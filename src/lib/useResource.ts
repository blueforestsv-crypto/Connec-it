"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Carga datos del servidor al abrir la pantalla (y cuando cambia `key`).
 *
 * - `data`: lo cargado (null mientras carga la primera vez).
 * - `error`: mensaje si falló.
 * - `loading`: true mientras se pide (también al recargar).
 * - `reload()`: vuelve a pedirlo; `setData` para cambios locales
 *   (p. ej. al mover un candidato) sin volver a descargar.
 *
 * El estado solo se cambia cuando llega la respuesta, nunca durante el
 * efecto (así lo pide React para no renderizar de más).
 */
export function useResource<T>(fetcher: () => Promise<T>, key = "") {
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const request = `${key}#${version}`;

  useEffect(() => {
    let alive = true;
    fetcherRef.current().then(
      (value) => {
        if (!alive) return;
        setData(value);
        setError("");
        setLoadedFor(request);
      },
      (e: unknown) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "No se pudo cargar la información.");
        setLoadedFor(request);
      }
    );
    return () => {
      alive = false;
    };
  }, [request]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data, setData, error, setError, loading: loadedFor !== request, reload };
}
