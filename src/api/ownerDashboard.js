import { api } from "./api";

/**
 * Tablero del anunciante (v2.1): estadísticas simples y posibles duplicadas.
 * Specs back `analytics/owner_stats` y `properties/duplicate_detection`. Solo desde hooks/.
 */
export const ownerDashboardApi = {
  /** GET /me/stats?days=7|30|90 → `{ data: {...} }` */
  getStats: (days) => api.get("/me/stats", { params: { days } }),

  /** GET /me/properties/duplicates → `{ groups, total_groups, total_properties }` */
  getDuplicates: () => api.get("/me/properties/duplicates"),
};
