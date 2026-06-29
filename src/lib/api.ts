const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type LoginResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("connect_it_access_token");
}

export async function loginCompany(email: string, password: string) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (!response.ok) {
    throw new Error("No se pudo iniciar sesión");
  }

  return (await response.json()) as LoginResponse;
}

export async function apiGet<T>(path: string) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("No se pudo cargar la información");
  }

  return (await response.json()) as T;
}

export async function apiPost<T>(path: string, body: unknown) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error("No se pudo guardar la información");
  }

  return (await response.json()) as T;
}

export async function apiPatch<T>(path: string, body: unknown) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error("No se pudo actualizar la información");
  }

  return (await response.json()) as T;
}