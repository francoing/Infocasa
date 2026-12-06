import { useAuthStore } from "../store/useAuthStore";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

/** Base de la API (para links directos, ej. descargas públicas como la plantilla CSV). */
export const API_BASE_URL = API_URL;

const getHeaders = (isMultipart = false) => {
  const headers = {
    "Accept": "application/json"
  };
  if (!isMultipart) {
    headers["Content-Type"] = "application/json";
  }
  const token = useAuthStore.getState().token;
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// Serializa params estilo axios (`api.get(url, { params: {...} })`) al query string,
// respetando un `?` ya presente en el endpoint y omitiendo valores vacíos/null/undefined.
// Sin esto, el 2º argumento se ignoraba y los filtros (ej: status/date_from/date_to
// de Consultas) nunca llegaban al backend.
const appendParams = (endpoint, params) => {
  if (!params || typeof params !== "object") return endpoint;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      qs.append(key, value);
    }
  }
  const str = qs.toString();
  if (!str) return endpoint;
  return endpoint + (endpoint.includes("?") ? "&" : "?") + str;
};

const handleResponse = async (res) => {
  if (!res.ok) {
    let errorData = null;
    try {
      errorData = await res.json();
    } catch (e) {
      // Ignore if response body is not JSON
    }
    const error = new Error(errorData?.message || `API error: ${res.status}`);
    error.status = res.status;
    error.code = errorData?.code;
    error.errors = errorData?.errors;
    throw error;
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
};

export async function getPublicJson(endpoint, { params, signal } = {}) {
  const response = await fetch(`${API_URL}${appendParams(endpoint, params)}`, {
    headers: { Accept: "application/json" },
    signal,
  });
  return handleResponse(response);
}

const realApi = {
  get: async (endpoint, { params } = {}) => {
    const res = await fetch(`${API_URL}${appendParams(endpoint, params)}`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  post: async (endpoint, data) => {
    const isMultipart = data instanceof FormData;
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: getHeaders(isMultipart),
      body: isMultipart ? data : JSON.stringify(data)
    });
    return handleResponse(res);
  },

  put: async (endpoint, data) => {
    const isMultipart = data instanceof FormData;
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "PUT",
      headers: getHeaders(isMultipart),
      body: isMultipart ? data : JSON.stringify(data)
    });
    return handleResponse(res);
  },

  patch: async (endpoint, data) => {
    const isMultipart = data instanceof FormData;
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "PATCH",
      headers: getHeaders(isMultipart),
      body: isMultipart ? data : JSON.stringify(data)
    });
    return handleResponse(res);
  },

  /** Descarga un archivo (ej. CSV): devuelve `{ blob, filename }`. */
  download: async (endpoint, { params } = {}) => {
    const headers = getHeaders();
    headers["Accept"] = "text/csv, application/json";
    const res = await fetch(`${API_URL}${appendParams(endpoint, params)}`, { headers });
    if (!res.ok) await handleResponse(res);
    const disposition = res.headers.get("Content-Disposition") || "";
    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
    return { blob: await res.blob(), filename: match ? decodeURIComponent(match[1]) : "infocasa.csv" };
  },

  delete: async (endpoint) => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "DELETE",
      headers: getHeaders()
    });
    return handleResponse(res);
  }
};

/**
 * Proxy que switchea entre mock y backend real en caliente.
 * - VITE_USE_MOCK=false → usa realApi (fetch al backend)
 * - VITE_USE_MOCK=true  → importa y usa mockApi (datos locales)
 *
 * El mock se importa lazy para no inflar el bundle en producción.
 */
export const api = new Proxy({}, {
  get(_, method) {
    return async (...args) => {
      if (USE_MOCK) {
        const mod = await import("../mock/index.js");
        return mod.mockApi[method](...args);
      }
      return realApi[method](...args);
    };
  },
});
