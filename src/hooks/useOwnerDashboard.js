import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/api";
import { ownerDashboardApi } from "../api/ownerDashboard";

const DUPLICATES_KEY = ["property_duplicates"];

/** Estadísticas simples de mis propiedades (spec back `analytics/owner_stats`). */
export const useOwnerStats = (days, { enabled = true } = {}) =>
  useQuery({
    queryKey: ["owner_stats", days],
    enabled,
    staleTime: 60_000,
    queryFn: async () => (await ownerDashboardApi.getStats(days))?.data ?? null,
  });

/** Posibles duplicadas; se pide al abrir el detector y siempre fresco. */
export const useDuplicateProperties = ({ enabled = false } = {}) =>
  useQuery({
    queryKey: DUPLICATES_KEY,
    enabled,
    staleTime: 0,
    gcTime: 0,
    queryFn: async () => {
      const res = await ownerDashboardApi.getDuplicates();
      return { groups: res?.groups ?? [], totalGroups: res?.total_groups ?? 0 };
    },
  });

const invalidateMine = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: ["me_properties"] });
  queryClient.invalidateQueries({ queryKey: ["properties"] });
  queryClient.invalidateQueries({ queryKey: ["owner_stats"] });
  queryClient.invalidateQueries({ queryKey: ["publication_quota"] });
};

/** Eliminar una de las repetidas (mismo endpoint que "Eliminar" en Mis propiedades). */
export const useDeleteDuplicate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/properties/${id}`),
    onSuccess: () => invalidateMine(queryClient),
  });
};

/** Pausar una de las repetidas (solo publicadas; mismo endpoint que el botón pausar). */
export const usePauseDuplicate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.patch(`/properties/${id}/toggle-status`),
    onSuccess: () => {
      invalidateMine(queryClient);
      queryClient.invalidateQueries({ queryKey: DUPLICATES_KEY });
    },
  });
};
