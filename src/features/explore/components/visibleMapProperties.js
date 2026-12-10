const empty = [];

function containsRing(lng, lat, ring) {
  let inside = false;
  for (let i = 1; i < ring.length; i++) {
    const [x1, y1] = ring[i - 1];
    const [x2, y2] = ring[i];
    if ((y1 > lat) !== (y2 > lat) && lng < x1 + (x2 - x1) * (lat - y1) / (y2 - y1)) inside = !inside;
  }
  return inside;
}

function containsPolygon(lng, lat, [outline, ...holes]) {
  return Boolean(outline && containsRing(lng, lat, outline) && !holes.some((ring) => containsRing(lng, lat, ring)));
}

export function geometryContainsPoint(geometry, { latitude, longitude }) {
  if (latitude == null || longitude == null || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) return false;
  if (geometry?.type === "GeometryCollection") return geometry.geometries.some((part) => geometryContainsPoint(part, { latitude, longitude }));
  const polygons = geometry?.type === "MultiPolygon" ? geometry.coordinates
    : geometry?.type === "Polygon" ? [geometry.coordinates] : empty;
  return polygons.some((rings) => containsPolygon(Number(longitude), Number(latitude), rings));
}

export const countLocatedProperties = (properties) => properties.filter(({ latitude, longitude }) =>
  latitude != null && longitude != null && Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude))).length;

export function visibleMapProperties(properties, { selection, boundaries, hasAppliedArea, directLocationSearch }) {
  // An applied area already scopes the server results; a browsed department must not narrow it.
  if (hasAppliedArea) return properties;
  if (selection.overview) return empty;
  if (selection.department) {
    const geometry = boundaries?.features.find(({ properties: zone }) => zone.id === selection.department)?.geometry;
    return properties.filter((point) => geometryContainsPoint(geometry, point));
  }
  return directLocationSearch && (selection.filterFocus || !selection.province) ? properties : empty;
}
