const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const ACCESS_TOKEN_KEY = "connect_it_access_token";
const REFRESH_TOKEN_KEY = "connect_it_refresh_token";

// Render (plan gratuito) puede tardar hasta ~1 minuto en despertar.
const REQUEST_TIMEOUT_MS = 25_000;
const MAX_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 2_000;
const RETRYABLE_STATUS = new Set([502, 503, 504]);

export type LoginResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

type AccessTokenResponse = {
  access_token: string;
  token_type: string;
};

export class ApiError extends Error {
  status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// =====================================================
// SESIÓN (localStorage)
// =====================================================
function readStorage(key: string) {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveSession(accessToken: string, refreshToken?: string) {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    // Almacenamiento no disponible (modo privado, etc.)
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // ignorar
  }
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/login")) return;
  window.location.href = "/login";
}

function sessionExpired(): never {
  clearSession();
  redirectToLogin();
  throw new ApiError("Tu sesión expiró. Inicia sesión nuevamente.", 401);
}

// =====================================================
// FETCH CON TIMEOUT Y REINTENTOS
// =====================================================
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Reintenta cuando el servidor está despertando (502/503/504).
 * Los errores de red / timeout solo se reintentan si `retryOnNetworkError`
 * es true (peticiones idempotentes), para no duplicar POST/PATCH que quizá
 * sí llegaron al servidor.
 */
async function fetchWithRetry(
  url: string,
  init: RequestInit,
  retryOnNetworkError: boolean
): Promise<Response> {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const isLastAttempt = attempt === MAX_ATTEMPTS;

    try {
      const response = await fetchWithTimeout(url, init);

      if (RETRYABLE_STATUS.has(response.status) && !isLastAttempt) {
        await sleep(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1));
        continue;
      }

      return response;
    } catch (error) {
      lastError = error;

      if (!retryOnNetworkError || isLastAttempt) break;

      await sleep(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1));
    }
  }

  console.error("Error de conexión con la API:", lastError);
  throw new ApiError(
    "No se pudo conectar con el servidor. Puede estar iniciando; intenta de nuevo en unos segundos.",
    null
  );
}

// =====================================================
// RENOVACIÓN DEL ACCESS TOKEN
// =====================================================
let refreshPromise: Promise<string | null> | null = null;

async function doRefresh(): Promise<string | null> {
  const refreshToken = readStorage(REFRESH_TOKEN_KEY);
  if (!refreshToken) return null;

  let response: Response;
  try {
    response = await fetchWithRetry(
      `${API_URL}/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      },
      true
    );
  } catch {
    // Error de red: no cerramos la sesión, solo informamos.
    throw new ApiError(
      "No se pudo conectar con el servidor para renovar la sesión.",
      null
    );
  }

  if (!response.ok) return null;

  const data = (await response.json()) as AccessTokenResponse;
  saveSession(data.access_token);
  return data.access_token;
}

/** Varias peticiones con 401 simultáneas comparten una sola renovación. */
function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// =====================================================
// PETICIÓN AUTENTICADA
// =====================================================
async function request<T>(
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  path: string,
  body: unknown,
  errorMessage: string
): Promise<T> {
  const send = (token: string) => {
    const headers: Record<string, string> = {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    };
    if (body !== undefined) headers["Content-Type"] = "application/json";

    return fetchWithRetry(
      `${API_URL}${path}`,
      {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      },
      method === "GET"
    );
  };

  let token = readStorage(ACCESS_TOKEN_KEY);

  if (!token) {
    token = await refreshAccessToken();
    if (!token) sessionExpired();
  }

  let response = await send(token);

  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    if (!newToken) sessionExpired();
    response = await send(newToken);
    if (response.status === 401) sessionExpired();
  }

  if (!response.ok) {
    throw new ApiError(
      (await serverMessage(response)) ?? errorMessage,
      response.status
    );
  }

  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}

/**
 * Mensaje que explica el error (FastAPI lo manda en "detail"), para
 * mostrar "Esta oferta ya cerró" en vez de un error genérico.
 */
async function serverMessage(response: Response): Promise<string | null> {
  try {
    const data = await response.json();
    const detail = data?.detail;
    if (typeof detail === "string" && detail.trim()) return detail;
    // Errores de validación: [{ msg: "..." }]
    if (Array.isArray(detail) && typeof detail[0]?.msg === "string") {
      return String(detail[0].msg).replace(/^Value error, /, "");
    }
  } catch {
    // La respuesta no era JSON.
  }
  return null;
}

// =====================================================
// API PÚBLICA
// =====================================================

/** Despierta la API (Render) en segundo plano, p. ej. al abrir el login. */
export function wakeUpApi() {
  fetch(`${API_URL}/health`, { method: "GET" }).catch(() => {});
}

export async function loginCompany(email: string, password: string) {
  // El login es seguro de reintentar: solo crea un refresh token nuevo.
  const response = await fetchWithRetry(
    `${API_URL}/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        // Se ve en "Sesiones activas" (solo ASCII: es un encabezado HTTP).
        "X-Device-Name": "Connect It (web)",
      },
      body: JSON.stringify({ email, password }),
    },
    true
  );

  if (response.status === 401) {
    throw new ApiError("Correo o contraseña incorrectos.", 401);
  }

  if (!response.ok) {
    throw new ApiError(
      (await serverMessage(response)) ?? "No se pudo iniciar sesión",
      response.status
    );
  }

  return (await response.json()) as LoginResponse;
}

export async function logout() {
  const refreshToken = readStorage(REFRESH_TOKEN_KEY);
  clearSession();

  if (refreshToken) {
    fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    }).catch(() => {});
  }

  redirectToLogin();
}

export function apiGet<T>(path: string) {
  return request<T>("GET", path, undefined, "No se pudo cargar la información");
}

export function apiPost<T>(path: string, body: unknown) {
  return request<T>("POST", path, body, "No se pudo guardar la información");
}

export function apiPatch<T>(path: string, body: unknown) {
  return request<T>("PATCH", path, body, "No se pudo actualizar la información");
}

export function apiPut<T>(path: string, body: unknown) {
  return request<T>("PUT", path, body, "No se pudo guardar la información");
}

export function apiDelete<T = void>(path: string) {
  return request<T>("DELETE", path, undefined, "No se pudo eliminar");
}

/** Dirección del servidor (p. ej. para abrir el enlace temporal de un CV). */
export function apiUrl(path: string) {
  return `${API_URL}${path}`;
}

export function hasSession() {
  return Boolean(readStorage(ACCESS_TOKEN_KEY) || readStorage(REFRESH_TOKEN_KEY));
}

/** Crea la cuenta (luego se inicia sesión y se pasa a empresa). */
export async function registerAccount(data: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}) {
  const response = await fetchWithRetry(
    `${API_URL}/auth/register`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, accept_terms: true }),
    },
    false
  );
  if (!response.ok) {
    throw new ApiError(
      (await serverMessage(response)) ?? "No se pudo crear la cuenta.",
      response.status
    );
  }
}
