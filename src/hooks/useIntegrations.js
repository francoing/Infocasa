import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "../api/analytics";
import { checkGeoapifyKey } from "./geocodeAddress";

/** Consultas a Google Maps del mes y su precio (spec admin/integrations). */
export const useGoogleUsage = () => useQuery({
  queryKey: ["admin_integrations", "google_usage"],
  queryFn: async () => (await analyticsApi.getGoogleUsage()).data,
  staleTime: 60 * 1000,
});

/** Estado de las claves del servidor + la de Geoapify, que solo se puede probar desde el sitio. */
export function useIntegrationsHealth() {
  const fresh = useRef(false);
  const query = useQuery({
    queryKey: ["admin_integrations", "health"],
    queryFn: async () => {
      const params = fresh.current ? { fresh: 1 } : {};
      fresh.current = false;
      const [server, geoapify] = await Promise.all([analyticsApi.getIntegrationsHealth(params), checkGeoapifyKey()]);
      return {
        checkedAt: server.data.checked_at,
        services: [...server.data.services, { key: "geoapify", name: "Geoapify", purpose: "Buscador de direcciones", ...geoapify }],
      };
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const recheck = () => {
    fresh.current = true;
    return query.refetch();
  };
  return { ...query, recheck };
}
