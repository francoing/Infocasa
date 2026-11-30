import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/api";

/**
 * Publica borradores (uno o en lote). POST /properties/bulk-publish `{ ids }` →
 * `{ published, pending_approval, skipped, results: [{ id, status, reason }] }`.
 * El backend publica solo los borradores editables (temporarios → revisión) y no consume
 * cupo. Spec back `properties/bulk_publish` / front `dashboard/bulk_publish`.
 */
export const usePublishDrafts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids) => api.post("/properties/bulk-publish", { ids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me_properties"] });
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["publication_quota"] });
    },
  });
};
