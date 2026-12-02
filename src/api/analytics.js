import { api } from "./api";

/**
 * Métricas propias del sitio (spec `specs/admin/metrics/spec.md`, backend `analytics/admin_metrics`).
 * Solo se importa desde hooks/ (lint).
 */
export const analyticsApi = {
  /** Registra una vista de página o un clic de contacto. POST /track (pública). */
  track: (payload) => api.post("/track", payload),

  /** Reporte de tráfico. GET /admin/metrics/traffic */
  getTraffic: (params) => api.get("/admin/metrics/traffic", { params }),

  /** Ranking paginado de propiedades. GET /admin/metrics/properties */
  getPropertyRanking: (params) => api.get("/admin/metrics/properties", { params }),

  /** Resumen de contactos y conversión. GET /admin/metrics/properties/summary */
  getPropertySummary: (params) => api.get("/admin/metrics/properties/summary", { params }),

  /** Valor por inmobiliaria / publicador. GET /admin/metrics/publishers */
  getPublisherRanking: (params) => api.get("/admin/metrics/publishers", { params }),

  /** Reporte por período vs. el anterior. GET /admin/reports/summary */
  getReport: (params) => api.get("/admin/reports/summary", { params }),

  /** Descarga CSV (`dataset` = properties | publishers | traffic | leads). GET /admin/reports/export */
  exportCsv: (params) => api.download("/admin/reports/export", { params }),

  /** Opciones de los selectores de filtros. GET /admin/metrics/filters */
  getFilterOptions: () => api.get("/admin/metrics/filters"),

  /** Listado de moderación con filtros y paginado. GET /admin/properties */
  getAdminProperties: (params) => api.get("/admin/properties", { params }),
};
