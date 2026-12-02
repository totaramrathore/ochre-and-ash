// Same-origin "/api" by default (Vite proxy in dev; a Vercel rewrite in
// production). Set VITE_API_URL at build time to call a separately hosted API
// directly instead, e.g. https://ochre-ash-api.example.com
export const API_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const BASE_URL = `${API_ORIGIN}/api`;

export class ApiRequestError extends Error {
  constructor(message, code, status, details) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

function getToken() {
  return localStorage.getItem("vo_token");
}

async function request(path, { method = "GET", body, isFormData = false, auth = true } = {}) {
  const headers = {};
  if (!isFormData) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiRequestError("Unable to reach the server. Check your connection and try again.", "NETWORK_ERROR", 0);
  }

  if (response.status === 204) return null;

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiRequestError("The server returned an unexpected response.", "PARSE_ERROR", response.status);
  }

  if (!response.ok || payload.success === false) {
    const err = payload?.error || {};
    throw new ApiRequestError(err.message || "Something went wrong.", err.code || "UNKNOWN", response.status, err.details);
  }

  return payload;
}

export const api = {
  get: (path, opts = {}) => request(path, { method: "GET", ...opts }),
  post: (path, body, opts = {}) => request(path, { method: "POST", body, ...opts }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
  upload: (path, formData) => request(path, { method: "POST", body: formData, isFormData: true }),
};

export function buildQuery(params) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, value);
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
