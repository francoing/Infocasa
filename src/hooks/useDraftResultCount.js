import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/api";

// El listado y el mapa comparten los filtros del backend. Para previsualizar el
// total se pide una sola página, sin cargar todos los marcadores del mapa.
export default function useDraftResultCount(draftQuery, enabled) {
  const [settled, setSettled] = useState(null);
  useEffect(() => {
    if (!enabled) { setSettled(null); return; }
    const timer = window.setTimeout(() => setSettled(draftQuery), 350);
    return () => window.clearTimeout(timer);
  }, [draftQuery, enabled]);

  const { data } = useQuery({
    queryKey: ["properties", "filters-count", draftQuery],
    enabled: enabled && settled === draftQuery,
    staleTime: 15_000,
    retry: false,
    queryFn: async () => {
      const response = await api.get("/properties/search" + draftQuery);
      return Number.isInteger(response?.meta?.total) ? response.meta.total : null;
    },
  });

  return enabled && settled === draftQuery ? data : null;
}
