import { useSiteTracking } from "../hooks/useSiteTracking";

/** Registra las vistas de página para las métricas propias del admin. No renderiza nada. */
export default function SiteTracker() {
  useSiteTracking();
  return null;
}
