import { geometryContainsPoint } from "../../features/explore/components/visibleMapProperties.js";

const prefix = "demo-polygon-";
const paintingPrefix = "demo-localities-";
const catalogs = new Map();
const areas = new Map();
const storageKey = (token) => `infocasa.local-area.${token}`;

function storeArea(entry) {
  areas.set(entry.token, entry);
  try { sessionStorage.setItem(storageKey(entry.token), JSON.stringify(entry)); } catch { /* Use in-memory fallback. */ }
  return entry;
}

export function saveMockArea(geometry) {
  return storeArea({ token: prefix + crypto.randomUUID(), geometry });
}

function catalogFeatures(file) {
  if (!catalogs.has(file)) {
    catalogs.set(file, fetch(`/__mock/territories/${file}`).then(async (response) => {
      if (!response.ok) throw new Error("No se pudo cargar el contorno de la zona.");
      return (await response.json()).features;
    }).catch((error) => { catalogs.delete(file); throw error; }));
  }
  return catalogs.get(file);
}

export async function saveMockLocalityPainting(province, ids) {
  if (!/^\d{2}$/.test(province) || !Array.isArray(ids) || !ids.length || ids.length > 30) {
    throw new Error("Elegí entre 1 y 30 localidades de la misma provincia.");
  }
  const selectedIds = new Set(ids);
  const selected = (await catalogFeatures(`${province}-localities`)).filter(({ properties }) => selectedIds.has(properties.id));
  if (selected.length !== selectedIds.size) throw new Error("No se encontró el contorno de todas las localidades.");
  const bounds = selected.map(({ properties }) => properties.bounds);
  return storeArea({
    token: paintingPrefix + crypto.randomUUID(),
    geometry: { type: "GeometryCollection", geometries: selected.map(({ geometry }) => geometry) },
    painting: {
      province, localities: selected.map(({ properties }) => properties.id),
      bounds: [Math.min(...bounds.map((b) => b[0])), Math.min(...bounds.map((b) => b[1])),
        Math.max(...bounds.map((b) => b[2])), Math.max(...bounds.map((b) => b[3]))],
    },
  });
}

export function readMockArea(token) {
  if (areas.has(token)) return areas.get(token);
  if (!token.startsWith(prefix) && !token.startsWith(paintingPrefix)) return null;
  try { return JSON.parse(sessionStorage.getItem(storageKey(token))); } catch { return null; }
}

export async function resolveMockArea(token) {
  const stored = readMockArea(token);
  if (stored) return stored;
  const match = token.match(/^territory:(\d{2}-localities|\d{8}-neighborhoods):([0-9a-f-]+)$/);
  if (match) {
    const [, file, id] = match;
    const feature = (await catalogFeatures(file)).find(({ properties }) => properties.id === id);
    if (feature) {
      const entry = { token, geometry: feature.geometry, territory: feature.properties };
      areas.set(token, entry);
      return entry;
    }
  }
  throw Object.assign(new Error("El área no está disponible."), { code: "area_unavailable" });
}

export function matchesMockArea(token, point) {
  const entry = readMockArea(token);
  return Boolean(point && entry && geometryContainsPoint(entry.geometry, point));
}
