// Helpers puros del gate de ubicación. Sin estado ni efectos (ver .ai/context/architecture.md).

/** Provincias habilitadas para usar la aplicación (forma canónica, con acento). */
export const NOA_PROVINCES = ["Catamarca", "Jujuy", "La Rioja", "Salta", "Santiago del Estero", "Tucumán"];

/**
 * Normaliza un nombre de provincia para comparar sin depender de acentos ni casing:
 * "Tucumán" / "Tucuman" / "TUCUMÁN" -> "tucuman".
 */
export const normalizeProvince = (value) => {
  if (!value) return ""; // null / undefined / "" → sin provincia
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita diacríticos (acentos)
    .toLowerCase()
    .trim();
};

const ALLOWED_NORM = NOA_PROVINCES.map(normalizeProvince);

/**
 * Compara el nombre normalizado y tolera prefijos como "Provincia de Tucumán".
 */
export const isAllowedProvince = (province) => {
  const norm = normalizeProvince(province);
  if (!norm) return false;
  return ALLOWED_NORM.includes(norm.replace(/^provincia (de |del )?/, ""));
};

function ringLocation([x, y], ring) {
  let inside = false;
  const tolerance = 1e-10;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[j];
    const [bx, by] = ring[i];
    const cross = (x - ax) * (by - ay) - (y - ay) * (bx - ax);
    if (Math.abs(cross) <= tolerance
      && x >= Math.min(ax, bx) - tolerance && x <= Math.max(ax, bx) + tolerance
      && y >= Math.min(ay, by) - tolerance && y <= Math.max(ay, by) + tolerance) {
      return "boundary";
    }
    if ((ay > y) !== (by > y) && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) inside = !inside;
  }
  return inside ? "inside" : "outside";
}

function polygonCovers(point, [exterior, ...holes]) {
  return ringLocation(point, exterior) !== "outside"
    && holes.every((hole) => ringLocation(point, hole) !== "inside");
}

export function findProvinceAt({ features }, { latitude, longitude }) {
  const point = [longitude, latitude];
  const match = features.find(({ geometry }) => {
    if (geometry.type === "Polygon") return polygonCovers(point, geometry.coordinates);
    if (geometry.type === "MultiPolygon") return geometry.coordinates.some((polygon) => polygonCovers(point, polygon));
    return false;
  });
  return match?.properties.name ?? null;
}
