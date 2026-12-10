import { useMemo } from "react";
import { countLocatedProperties, geometryContainsPoint } from "./visibleMapProperties";

function resultMessage({ loading, unavailable, failed, awaitingArea, count, selection }) {
  if (loading) return "Cargando conteo…";
  if (failed || unavailable || awaitingArea) return "Conteo no disponible";
  if (count !== null) return null;
  if (selection.locality || selection.department) return "No hay contorno disponible para contar esta zona.";
  return "Seleccioná una zona para ver el conteo.";
}

export function useMapResultCount({ properties, mapProperties, selection, catalog, areaToken, areaPending, hasAppliedArea, directLocationSearch, status, unavailable }) {
  const boundaries = catalog.boundaries.data;
  const localityGeometry = selection.locality && catalog.localities.data?.features
    .find(({ properties: place }) => place.id === selection.locality)?.geometry;
  const hasDepartment = Boolean(selection.department && boundaries?.features.some(({ properties: zone }) =>
    zone.id === selection.department));
  const count = useMemo(() => {
    if (hasAppliedArea) return countLocatedProperties(properties);
    if (areaToken) return null;
    if (selection.locality) return localityGeometry
      ? properties.filter((point) => geometryContainsPoint(localityGeometry, point)).length : null;
    if (hasDepartment || (directLocationSearch && !selection.overview && (selection.filterFocus || !selection.province))) {
      return countLocatedProperties(mapProperties);
    }
    return null;
  }, [hasAppliedArea, areaToken, selection, localityGeometry, hasDepartment, directLocationSearch, properties, mapProperties]);
  const scopeLoading = (areaToken && areaPending)
    || (!areaToken && (selection.locality ? catalog.localities.isPending : selection.department && catalog.boundaries.isPending));
  return { count, countMessage: resultMessage({ loading: status.loading || scopeLoading, unavailable,
    failed: status.error, awaitingArea: areaToken && !hasAppliedArea, count, selection }) };
}
