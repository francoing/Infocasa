import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/api";

export const useSearchArea = (token) => {
  const client = useQueryClient();
  const cacheArea = (entry) => client.setQueryData(["search-area", entry.token], entry);
  const area = useQuery({
    queryKey: ["search-area", token],
    queryFn: async () => (await api.get(`/search/areas/${encodeURIComponent(token)}`)).data,
    enabled: Boolean(token),
    retry: false,
  });

  const save = useMutation({
    mutationFn: async (geometry) => (await api.post("/search/areas", { geometry })).data,
    onSuccess: cacheArea,
  });

  const paint = useMutation({
    mutationFn: async (selection) => (await api.post("/search/areas/localities", selection)).data,
    onSuccess: cacheArea,
  });

  return { area, save, paint };
};
