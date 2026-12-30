import { useMutation } from "@tanstack/react-query";
import { api } from "../api/api";

/** Compara la dirección y el pin con Google Maps: { status: 'match'|'far'|'not_found', distance_m }. */
export const useGoogleLocationCheck = () => useMutation({
  mutationFn: async (place) => (await api.post("/properties/location-check", place)).data,
});
