import { useQueries, useQuery } from "@tanstack/react-query";
import { getPublicJson } from "../api/api";

const root = `${import.meta.env.BASE_URL}geo/noa/`;

async function readCatalogFile(name, { signal, version = "", base = root } = {}) {
  const response = await fetch(`${base}${name}${version ? `?v=${encodeURIComponent(version)}` : ""}`, { signal });
  if (!response.ok) throw new Error("No se pudo cargar el catálogo territorial.");
  return response.json();
}

export const readDepartmentShapes = (signal) => readCatalogFile("department-shapes.json", { signal });
export const readNoaProvinces = (signal) => readCatalogFile("provinces.json", { signal });

const catalogQuery = (name, enabled = true, version = "") => ({
  queryKey: ["noa-catalog", name, version],
  enabled,
  staleTime: Infinity,
  queryFn: ({ signal }) => readCatalogFile(name, { signal, version }),
});

const useCatalogFile = (...args) => useQuery(catalogQuery(...args));
export const useNoaManifest = () => useCatalogFile("manifest.json");

export const useNoaPlaceSearch = (manifest, enabled) => {
  const provinces = manifest?.provinces ?? [];
  return useQueries({
    queries: enabled && manifest ? [
      ...provinces.map(({ id }) => catalogQuery(`${id}-places.json`, true, manifest.version)),
      ...(manifest.files?.["neighborhoods-index.json"]
        ? [catalogQuery("neighborhoods-index.json", true, manifest.version)] : []),
    ] : [],
    combine: (results) => ({
      places: results.flatMap((result) => result.data ?? []),
      loading: enabled && (!manifest || results.some((result) => result.isPending)),
      error: results.some((result) => result.isError),
    }),
  });
};

function useTerritoryFile(file, enabled, version) {
  return useQuery({
    queryKey: ["noa-territory-geometry", file, version],
    enabled,
    staleTime: Infinity,
    queryFn: ({ signal }) => import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === "true"
      ? readCatalogFile(file, { signal, version, base: "/__mock/territories/" })
      : getPublicJson(`/search/territories/${file}`, { params: { v: version }, signal }),
  });
}

export const useNoaCatalog = ({ province, department, locality, layer }) => {
  const manifest = useNoaManifest();
  const version = manifest.data?.version;
  const provinces = useCatalogFile("provinces.json", Boolean(version), version);
  const places = useCatalogFile(`${province}-places.json`, Boolean(version && province), version);
  const boundaries = useCatalogFile(`${province}-departments.json`, Boolean(version && province), version);
  const localities = useTerritoryFile(`${province}-localities`,
    Boolean(version && province && (department || locality || layer === "localities")), version);
  return { manifest, provinces, places, boundaries, localities };
};
