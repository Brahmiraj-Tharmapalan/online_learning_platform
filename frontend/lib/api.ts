/**
 * Minimal fetch wrapper for the frontend.
 * - Uses NEXT_PUBLIC_API_URL as the API base URL.
 * - Sends credentials (cookies) with every request.
 * - On 401, attempts a single refresh via /auth/refresh then retries once.
 */
export type ApiError = { error: string };

/** Base API URL; include trailing /api in the environment variable. */
const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Perform an HTTP request to the backend API.
 * @param path API path beginning with '/...'
 * @param init RequestInit overrides
 * @param _retried Internal flag to prevent infinite retry loops
 */
async function request<T>(path: string, init: RequestInit = {}, _retried = false): Promise<T> {
  const url = `${baseURL}${path}`.replace(/\/$/, '')
  const doFetch = () => fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {})
    },
    ...init
  })

  let res = await doFetch()
  if (res.status === 401 && !_retried) {
    // try refresh then retry once
    const refreshRes = await fetch(`${baseURL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' }
    })
    if (refreshRes.ok) {
      res = await request<T>(path, init, true) as any
      return res as any
    }
  }

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : undefined

  if (!res.ok) {
    const message = (data as ApiError | undefined)?.error || res.statusText
    throw new Error(message)
  }

  return data as T
}

/**
 * Convenience API helpers bound to the configured base URL.
 */
export const api = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, { method: 'GET', ...(init || {}) }),
  post: <T, B = unknown>(path: string, body?: B, init?: RequestInit) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined, ...(init || {}) }),
  put: <T, B = unknown>(path: string, body?: B, init?: RequestInit) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined, ...(init || {}) }),
  delete: <T>(path: string, init?: RequestInit) => request<T>(path, { method: 'DELETE', ...(init || {}) }),
};
