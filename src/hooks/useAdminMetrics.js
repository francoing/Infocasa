import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { analyticsApi } from "../api/analytics";
import { mapProperty } from "./useProperties";
import { readPaginated } from "../lib/pagination";
import { cleanParams, csvFilename } from "./adminMetrics.helpers";

/**
 * Datos del panel de métricas del admin y del listado de moderación con filtros
 * (spec `specs/admin/metrics/spec.md`). Solo se habilitan para admin.
 */
const STALE = 60 * 1000;

export function useTrafficMetrics(filters, { enabled = true } = {}) {
  const params = cleanParams(filters);
  return useQuery({
    queryKey: ["admin_metrics", "traffic", params],
    queryFn: async () => (await analyticsApi.getTraffic(params))?.data ?? null,
    enabled,
    staleTime: STALE,
    placeholderData: keepPreviousData,
  });
}

export function usePropertyMetricsSummary(filters, { enabled = true } = {}) {
  const params = cleanParams(filters);
  return useQuery({
    queryKey: ["admin_metrics", "properties_summary", params],
    queryFn: async () => (await analyticsApi.getPropertySummary(params))?.data ?? null,
    enabled,
    staleTime: STALE,
    placeholderData: keepPreviousData,
  });
}

export function usePropertyRanking(filters, page = 1, { enabled = true } = {}) {
  const params = cleanParams({ ...filters, page });
  return useQuery({
    queryKey: ["admin_metrics", "properties_ranking", params],
    queryFn: async () => readPaginated(await analyticsApi.getPropertyRanking(params)),
    enabled,
    staleTime: STALE,
    placeholderData: keepPreviousData,
  });
}

export function usePublisherRanking(filters, page = 1, { enabled = true } = {}) {
  const params = cleanParams({ ...filters, page });
  return useQuery({
    queryKey: ["admin_metrics", "publishers", params],
    queryFn: async () => readPaginated(await analyticsApi.getPublisherRanking(params)),
    enabled,
    staleTime: STALE,
    placeholderData: keepPreviousData,
  });
}

export function useMetricsReport(filters, { enabled = true } = {}) {
  const params = cleanParams(filters);
  return useQuery({
    queryKey: ["admin_metrics", "report", params],
    queryFn: async () => (await analyticsApi.getReport(params))?.data ?? null,
    enabled,
    staleTime: STALE,
    placeholderData: keepPreviousData,
  });
}

/** Descarga un CSV del panel. `mutate({ dataset, ...filtros })`. */
export function useCsvExport() {
  return useMutation({
    mutationFn: async ({ dataset, ...filters }) => {
      const params = cleanParams({ ...filters, dataset });
      const { blob, filename } = await analyticsApi.exportCsv(params);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename && filename !== "infocasa.csv" ? filename : csvFilename(dataset, params);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return a.download;
    },
  });
}

export function useMetricFilterOptions({ enabled = true } = {}) {
  return useQuery({
    queryKey: ["admin_metrics", "filters"],
    queryFn: async () => (await analyticsApi.getFilterOptions())?.data ?? null,
    enabled,
    staleTime: 10 * 60 * 1000,
  });
}

/** Listado de moderación paginado. La key empieza con `admin_properties` para que las mutaciones lo refresquen. */
export function useAdminPropertiesList(filters, page = 1, { enabled = true } = {}) {
  const params = cleanParams({ ...filters, page, per_page: 20 });
  return useQuery({
    queryKey: ["admin_properties", "list", params],
    queryFn: async () => readPaginated(await analyticsApi.getAdminProperties(params), (p) => mapProperty(p)),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** Devuelve `value` recién cuando dejó de cambiar `delay` ms (para no consultar en cada tecla). */
export function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
