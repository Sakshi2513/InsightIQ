// src/api/apiClient.js

/**
 * Simple wrapper around fetch that prefixes the API base URL,
 * automatically includes credentials for CORS, and returns JSON.
 * Throws an error with the server-provided detail on non‑2xx responses.
 */
export async function apiRequest(path, options = {}) {
  const base = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";
  const url = `${base}${path}`;

  const response = await fetch(url, {
    credentials: "include",
    ...options,
  });

  if (!response.ok) {
    let detail = "Request failed";
    try {
      const data = await response.json();
      detail = data.detail || JSON.stringify(data);
    } catch (_) {}
    throw new Error(detail);
  }

  // For responses with no body (e.g., 204) we just return null
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  return null;
}
