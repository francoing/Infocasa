import { useCallback, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { analyticsApi } from "../api/analytics";
import { useAuthStore } from "../store/useAuthStore";
import { buildTrackPayload, getSessionSource, getTrackingIds, isTrackablePath } from "./siteTracking.helpers";

/**
 * Métricas propias del sitio (spec `specs/admin/metrics/spec.md`). Medir nunca rompe la UI:
 * los errores se ignoran. No se cuentan los admins ni las páginas privadas.
 */
function send(payload) {
  try {
    analyticsApi.track(payload)?.catch?.(() => {});
  } catch {
    /* nunca romper la UI por medición */
  }
}

/** Registra una vista por cada cambio de página. Se monta una vez en el router. */
export function useSiteTracking() {
  const { pathname, search } = useLocation();
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const lastPath = useRef(null);

  useEffect(() => {
    if (isAdmin || !isTrackablePath(pathname) || lastPath.current === pathname) return;
    lastPath.current = pathname;
    const source = getSessionSource(search, typeof document !== "undefined" ? document.referrer : "");
    send(buildTrackPayload({ pathname, ids: getTrackingIds(), source }));
  }, [pathname, search, isAdmin]);
}

/** Devuelve `track(channel, propertyId)` para los clics de contacto ("whatsapp" | "phone"). */
export function useContactTracking() {
  const { pathname } = useLocation();
  const isAdmin = useAuthStore((s) => s.isAdmin);

  return useCallback(
    (channel, propertyId) => {
      if (isAdmin || !propertyId) return;
      send(
        buildTrackPayload({
          event: channel === "phone" ? "contact_phone" : "contact_whatsapp",
          pathname,
          propertyId,
          ids: getTrackingIds(),
          source: getSessionSource(),
        })
      );
    },
    [pathname, isAdmin]
  );
}
