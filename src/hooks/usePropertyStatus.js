import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/api";

export const useTogglePropertyStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.patch(`/properties/${id}/toggle-status`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["property", String(id)] });
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["me_properties"] });
    },
  });
};