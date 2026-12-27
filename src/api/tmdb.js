import { useEffect, useState } from "react";

const BASE_URL = process.env.REACT_APP_TMDB_BASE_URL || "https://api.themoviedb.org/3";
const BEARER = process.env.REACT_APP_TMDB_BEARER;
const API_KEY = process.env.REACT_APP_TMDB_API_KEY;

const cache = new Map();

async function request(path, params, signal) {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries({ language: "en-US", ...params }).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, value);
  });
  if (!BEARER && API_KEY) url.searchParams.set("api_key", API_KEY);

  const cached = cache.get(url.href);
  if (cached) return cached;

  const response = await fetch(url, {
    signal,
    headers: {
      accept: "application/json",
      ...(BEARER && { Authorization: `Bearer ${BEARER}` }),
    },
  });
  if (!response.ok) {
    const error = new Error(`TMDB answered ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const data = await response.json();
  cache.set(url.href, data);
  return data;
}

/**
 * Load one TMDB endpoint. Pass `null` as the path to skip the request.
 * `retry` runs the same request again after a failure.
 */
export function useTMDB(path, params = {}) {
  const key = path && JSON.stringify([path, params]);
  const [state, setState] = useState({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    const [requestPath, requestParams] = JSON.parse(key);
    setState({ key });
    request(requestPath, requestParams, controller.signal)
      .then((data) => setState({ key, data }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ key, error });
      });
    return () => controller.abort();
  }, [key, attempt]);

  // While the key is changing, the old answer belongs to another page.
  const current = state.key === key ? state : {};
  return {
    data: current.data,
    error: current.error,
    loading: Boolean(key) && !current.data && !current.error,
    retry: () => setAttempt((n) => n + 1),
  };
}

export const image = (path, size) =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
