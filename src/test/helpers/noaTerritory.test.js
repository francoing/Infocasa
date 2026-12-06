import { describe, expect, it } from "vitest";
import { displayRing, findTerritory, indexTerritory, makePolygon, placeOptions, territoryAreaToken, territorySelection } from "@/features/explore/components/noaTerritory.helpers";
import { readFileSync } from "node:fs";
import { exploreToSearchUrl } from "@/features/explore/explore.helpers";
import { readFilters, searchToExploreUrl } from "@/features/search/search.helpers";
import { buildSearchQueryString, buildMapQueryString } from "@/hooks/properties.query";

describe("mapa por área", () => {
  it("cierra el trazo una sola vez y serializa longitud antes de latitud", () => {
    const points = [[-26.9, -65.3], [-26.8, -65.2], [-26.7, -65.3]];
    const polygon = makePolygon([...points, points[0]]);
    expect(polygon.coordinates[0]).toEqual([[-65.3, -26.9], [-65.2, -26.8], [-65.3, -26.7], [-65.3, -26.9]]);
    expect(displayRing(polygon)).toEqual(points);
    expect(makePolygon([points[0], points[0], points[1]])).toBeNull();
  });

  it("conserva el área y los filtros al alternar entre vistas y consultas", () => {
    const original = { areaToken: "area-ficticia", currency: "ARS", bedroomsMin: "2" };
    const getFilters = (url) => readFilters(new URL(url, "http://localhost").searchParams);
    const throughMap = getFilters(searchToExploreUrl(original));
    const throughList = getFilters(exploreToSearchUrl(throughMap));
    expect(throughList).toMatchObject(original);
    expect(buildMapQueryString(throughMap)).toContain("area_token=area-ficticia");
    expect(buildSearchQueryString(throughList)).toContain("area_token=area-ficticia");
  });

  it("permite encontrar el mismo gobierno local desde dos departamentos", () => {
    const municipality = { id: "001", kind: "government", departments: ["A", "B"] };
    const places = [municipality, { id: "L", kind: "locality", department: "B", government: "001" }];
    expect(placeOptions(places, "A", "").governments).toEqual([municipality]);
    expect(placeOptions(places, "B", "").governments).toEqual([municipality]);
    expect(placeOptions(places, "B", "001").localities.map(({ id }) => id)).toEqual(["L"]);
    expect(placeOptions(places, "A", "001").localities).toEqual([]);
  });

  it("prioriza Alderetes como localidad, distingue el municipio y elige las referencias oficiales", () => {
    const tucuman = JSON.parse(readFileSync("public/geo/noa/90-places.json", "utf8"));
    const index = indexTerritory([{ id: "90", province: "90", name: "Tucumán", kind: "province", bounds: [-67, -29, -64, -25] }], tucuman);
    const matches = findTerritory(index, "alderetes");
    expect(matches.filter(({ name, kind }) => name === "Alderetes" && kind === "locality")).toHaveLength(1);
    expect(matches[0]).toMatchObject({ name: "Alderetes", label: "Localidad", description: "Tucumán · Depto. Cruz Alta · Municipio de Alderetes" });
    expect(findTerritory(index, "ALDERETES tucuman")[0].id).toBe(matches[0].id);
    expect(territorySelection(matches[0])).toMatchObject({ province: "90", department: "90014", government: "900021", locality: "90014010" });
    expect(territoryAreaToken(matches[0])).toBe("territory:90-localities:90014010");
    expect(territoryAreaToken({ ...matches[0], bounds: undefined })).toBe("");
  });

  it("encuentra un barrio por ciudad y conserva su identidad al pasar al listado", () => {
    const tucuman = JSON.parse(readFileSync("public/geo/noa/90-places.json", "utf8"));
    const manifest = JSON.parse(readFileSync("public/geo/noa/manifest.json", "utf8"));
    const neighborhoods = JSON.parse(readFileSync("public/geo/noa/neighborhoods-index.json", "utf8"));
    const matches = findTerritory(indexTerritory(manifest.provinces, [...tucuman, ...neighborhoods]), "microcentro tucuman");
    expect(matches[0]).toMatchObject({ label: "Barrio", locality: "90084010", description: "San Miguel de Tucumán · Tucumán" });
    expect(territorySelection(matches[0])).toMatchObject({ locality: "90084010", neighborhood: "90084010-154" });
    const token = territoryAreaToken(matches[0]);
    expect(token).toBe("territory:90084010-neighborhoods:90084010-154");
    const url = exploreToSearchUrl({ areaToken: token });
    expect(readFilters(new URL(url, "http://localhost").searchParams).areaToken).toBe(token);
  });

  it("prioriza el nombre oficial Norte al escribir Barrio Nor", () => {
    const neighborhoods = JSON.parse(readFileSync("public/geo/noa/neighborhoods-index.json", "utf8"));
    const capital = neighborhoods.filter((place) => place.locality === "90084010");
    expect(findTerritory(indexTerritory([], capital), "Barrio Nor")[0]?.name).toBe("NORTE");
  });
});
