import { describe, expect, it, vi } from "vitest";
import { matchesMockArea, readMockArea, resolveMockArea, saveMockArea, saveMockLocalityPainting } from "@/mock/handlers/searchAreas";
import { mapProperties, searchProperties } from "@/mock/handlers/searchProperties";

const ring = [[-66, -28], [-64, -28], [-64, -26], [-66, -26], [-66, -28]];

describe("Áreas dibujadas en la demo", () => {
  it("guarda el polígono y distingue puntos interiores y exteriores", () => {
    const geometry = { type: "Polygon", coordinates: [ring] };
    const entry = saveMockArea(geometry);
    expect(readMockArea(entry.token)).toEqual(entry);
    expect(matchesMockArea(entry.token, { latitude: -27, longitude: -65 })).toBe(true);
    expect(matchesMockArea(entry.token, { latitude: -31, longitude: -65 })).toBe(false);
    expect(matchesMockArea(entry.token, null)).toBe(false);
  });

  it("resuelve la localidad oficial y filtra una selección de varios contornos sin sumar dos veces", async () => {
    const covers = (offset) => [[-65.24 + offset, -26.85], [-65.18 + offset, -26.85],
      [-65.18 + offset, -26.8], [-65.24 + offset, -26.8], [-65.24 + offset, -26.85]];
    const features = [0, 0.01].map((offset, i) => ({
      properties: { id: `9900000${i}`, name: `Localidad ${i}`, bounds: [-65.24 + offset, -26.85, -65.18 + offset, -26.8] },
      geometry: { type: "Polygon", coordinates: [covers(offset)] },
    }));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ features }) }));
    try {
      const official = await resolveMockArea("territory:99-localities:99000000");
      expect(official.territory.name).toBe("Localidad 0");
      const painted = await saveMockLocalityPainting("99", features.map(({ properties }) => properties.id));
      expect(painted.painting.localities).toEqual(["99000000", "99000001"]);
      expect(readMockArea(painted.token).geometry.type).toBe("GeometryCollection");
      const query = `?per_page=50&area_token=${encodeURIComponent(painted.token)}`;
      const map = mapProperties("/properties/map" + query).data;
      const ids = map.map(({ id }) => id);
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.length).toBeLessThan(mapProperties("/properties/map").data.length);
      expect(new Set(ids).size).toBe(ids.length);
      expect(searchProperties("/properties/search" + query).data.map(({ id }) => id)).toEqual(ids);
      await expect(resolveMockArea("territory:99-localities:99009999")).rejects.toMatchObject({ code: "area_unavailable" });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("filtra el mismo inventario en mapa y Marketplace", () => {
    const capital = [[-65.23, -26.85], [-65.18, -26.85], [-65.18, -26.80], [-65.23, -26.80], [-65.23, -26.85]];
    const { token } = saveMockArea({ type: "Polygon", coordinates: [capital] });
    const byMap = mapProperties("/properties/map?area_token=" + token).data;
    const byList = searchProperties("/properties/search?per_page=50&area_token=" + token);
    expect(byMap.length).toBeGreaterThan(0);
    expect(byMap.length).toBeLessThan(mapProperties("/properties/map").data.length);
    expect(byMap.map(({ id }) => id)).toEqual(byList.data.map(({ id }) => id));
    expect(byList.meta.total).toBe(byMap.length);
  });
});
