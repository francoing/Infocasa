/**
 * Helpers puros del registro propio de visitas (spec `specs/admin/metrics/spec.md`).
 * Sin datos personales: visitante y sesión son ids aleatorios del navegador.
 */

const VISITOR_KEY = "ic_vid";
const SESSION_KEY = "ic_sid";
const SESSION_SOURCE_KEY = "ic_ssrc";

/** Páginas privadas que no se cuentan como tráfico del sitio. */
const PRIVATE_PREFIXES = ["/dashboard", "/profile", "/payment", "/welcome", "/infocoins", "/admin", "/reset-password"];

export function isTrackablePath(pathname) {
  if (!pathname || !pathname.startsWith("/")) return false;
  return !PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function randomId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "");
  } catch {
    /* sin crypto: fallback */
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

function readOrCreate(storage, key) {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const id = randomId();
    storage.setItem(key, id);
    return id;
  } catch {
    return randomId();
  }
}

/** Id persistente del navegador (visitante) y de la pestaña (sesión). */
export function getTrackingIds() {
  return {
    visitor_id: readOrCreate(window.localStorage, VISITOR_KEY),
    session_id: readOrCreate(window.sessionStorage, SESSION_KEY),
  };
}

/**
 * Origen de la sesión: el referrer externo y los UTM de la PRIMERA página de la sesión.
 * Se guarda para que todas las páginas de la sesión cuenten con el mismo origen.
 */
export function getSessionSource(search = "", referrer = "") {
  try {
    const saved = window.sessionStorage.getItem(SESSION_SOURCE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    /* sin storage */
  }
  const params = new URLSearchParams(search);
  const source = compact({
    referrer: referrer || undefined,
    utm_source: params.get("utm_source") || undefined,
    utm_medium: params.get("utm_medium") || undefined,
    utm_campaign: params.get("utm_campaign") || undefined,
  });
  try {
    window.sessionStorage.setItem(SESSION_SOURCE_KEY, JSON.stringify(source));
  } catch {
    /* sin storage */
  }
  return source;
}

function compact(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}

/** Payload de `POST /track`. */
export function buildTrackPayload({ event = "page_view", pathname, propertyId, ids, source }) {
  return compact({
    event,
    path: (pathname || "/").slice(0, 255),
    property_id: propertyId ? Number(propertyId) : undefined,
    ...ids,
    ...source,
  });
}
