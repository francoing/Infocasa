import { useQuery } from "@tanstack/react-query";
import { api } from "../api/api";

/**
 * Pure: arma `{ [planId]: price }` a partir de los precios del backend, usando `fallback`
 * para los planes que no vinieron (o vinieron sin precio numérico).
 */
export const mergePlanPrices = (plans, fallback) => {
  const prices = { ...fallback };
  for (const plan of Array.isArray(plans) ? plans : []) {
    const price = Number(plan?.price);
    if (plan?.id in prices && plan?.price != null && Number.isFinite(price)) {
      prices[plan.id] = price;
    }
  }
  return prices;
};

/**
 * Precios de los planes para las landings públicas (Publicar gratis / Plan Fundador), por id.
 * Lee `GET /plans` (invitado; `targetRole: "agent"` pide los de inmobiliaria) y cae a
 * `fallback` mientras carga o si falla, así la landing nunca queda sin precio.
 *
 *   const prices = usePlanPrices("owner", { 2: 12000, 3: 24000 });
 */
export function usePlanPrices(targetRole, fallback) {
  const query = useQuery({
    queryKey: ["plans", "landing", targetRole],
    queryFn: async () => {
      const res = await api.get("/plans", { params: targetRole === "agent" ? { target_role: "agent" } : undefined });
      return res?.data || [];
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  return mergePlanPrices(query.data, fallback);
}
