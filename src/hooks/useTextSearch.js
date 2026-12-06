import { useMutation } from "@tanstack/react-query";
import { api } from "../api/api";

export function useTextSearch() {
  return useMutation({
    mutationFn: async (text) => (await api.post("/search/interpret", { text })).data,
  });
}
