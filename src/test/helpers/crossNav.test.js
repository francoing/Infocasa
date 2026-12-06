import { describe, it, expect } from "vitest";
import { exploreToSearchUrl, pathOperationToApi } from "@/features/explore/explore.helpers";
import { readFilters, readPage, updateFilter, searchToExploreUrl } from "@/features/search/search.helpers";
import { buildMapQueryString, buildSearchQueryString } from "@/hooks/properties.query";

// Parse "/path?query" → { path, params } para asertar sin depender del orden de los params.
const parse = (url) => {
  const [path, qs = ""] = url.split("?");
  return { path, params: Object.fromEntries(new URLSearchParams(qs)) };
};

describe("exploreToSearchUrl (mapa → listado)", () => {
  it("conserva TODOS los filtros hacia /search", () => {
    const { path, params } = parse(
      exploreToSearchUrl({ operation: "sale", location: "Tafí del Valle", propertyTypeId: "3" })
    );
    expect(path).toBe("/search");
    expect(params).toEqual({ operation: "sale", location: "Tafí del Valle", propertyTypeId: "3" });
  });

  it("sin filtros → /search pelado", () => {
    expect(exploreToSearchUrl({})).toBe("/search");
  });
});

describe("searchToExploreUrl (listado → mapa)", () => {
  it("conserva TODOS los filtros hacia /explore (incluida la operación)", () => {
    const { path, params } = parse(
      searchToExploreUrl({ operation: "rent", location: "San Miguel", propertyTypeId: "2" })
    );
    expect(path).toBe("/explore");
    expect(params).toEqual({ operation: "rent", location: "San Miguel", propertyTypeId: "2" });
  });

  it("'Todas' (operación vacía) NO fuerza ninguna operación → el mapa muestra todas", () => {
    const { path, params } = parse(searchToExploreUrl({ operation: "", location: "Termas" }));
    expect(path).toBe("/explore");
    expect(params.operation).toBeUndefined();
    expect(params.location).toBe("Termas");
  });

  it("emite lat/lng/bbox para el zoom cuando hay coords", () => {
    const { params } = parse(
      searchToExploreUrl({ operation: "rent", location: "Yerba Buena", lat: -26.81, lng: -65.31, bbox: [-65.4, -26.9, -65.2, -26.7] })
    );
    expect(params.lat).toBe("-26.81");
    expect(params.lng).toBe("-65.31");
    expect(params.bbox).toBe("-65.4,-26.9,-65.2,-26.7");
  });

  it("sin coords no agrega lat/lng/bbox; coords parciales se ignoran", () => {
    expect(parse(searchToExploreUrl({ operation: "rent", location: "YB" })).params).toEqual({ operation: "rent", location: "YB" });
    expect(parse(searchToExploreUrl({ operation: "sale", location: "X", lat: -26.8 })).params).toEqual({ operation: "sale", location: "X" });
  });
});

describe("pathOperationToApi (semilla del path viejo /explore/:operation)", () => {
  it("mapea segmentos conocidos y cae a '' (todas) si no", () => {
    expect(pathOperationToApi("Comprar")).toBe("sale");
    expect(pathOperationToApi("Alquilar")).toBe("rent");
    expect(pathOperationToApi("Temporario")).toBe("temporary_rent");
    expect(pathOperationToApi("todas")).toBe("");
    expect(pathOperationToApi(undefined)).toBe("");
  });
});

it("conserva los filtros del enlace y separa página y foco de la consulta", () => {
  const original = new URLSearchParams(
    "operation=rent&currency=ARS&minPrice=0&maxPrice=100000&bedroomsMin=2&bedroomsMax=2&roomsMin=1&roomsMax=3&type=Casa&location=Tafí&neighborhood=Barrio+Norte&zoneId=8&features%5B%5D=Quincho&features%5B%5D=Jardín&lat=0&lng=-65&page=2",
  );
  const filters = readFilters(original);
  const mapUrl = searchToExploreUrl(filters);
  const mapParams = new URLSearchParams(mapUrl.split("?")[1]);
  const listParams = new URLSearchParams(exploreToSearchUrl(readFilters(mapParams)).split("?")[1]);
  expect(mapParams.has("page")).toBe(false);
  expect(listParams.get("lat")).toBe("0");
  expect(listParams.get("neighborhood")).toBe("Barrio Norte");
  expect(listParams.getAll("features[]")).toEqual(["Quincho", "Jardín"]);
  const mapQuery = new URLSearchParams(buildMapQueryString(readFilters(mapParams)));
  const listQuery = new URLSearchParams(buildSearchQueryString({ ...readFilters(listParams), page: 1 }));
  listQuery.delete("page");
  listQuery.delete("per_page");
  expect([...mapQuery]).toEqual([...listQuery]);
  expect(mapQuery.get("city")).toBe("Tafí");
  expect(mapQuery.get("bedrooms_max")).toBe("2");
  expect(mapQuery.get("property_type_slug")).toBe("casa");
  expect(mapQuery.getAll("features[]")).toEqual(["Quincho", "Jardín"]);
  expect(mapQuery.has("lat")).toBe(false);
});

it("conserva el foco al cambiar de precio y lo descarta al cambiar de ubicación", () => {
  const filters = readFilters(new URLSearchParams("location=Tafí&lat=-26.82&lng=-65.21&bbox=-65.3,-26.9,-65.2,-26.8"));
  expect(updateFilter(filters, "maxPrice", "500")).toMatchObject({ lat: -26.82, lng: -65.21 });
  expect(updateFilter(filters, "province", "Tucumán")).toMatchObject({ lat: null, lng: null, bbox: null });
  expect(parse(searchToExploreUrl({ lat: "91", lng: -65 })).params).toEqual({});
  expect(parse(searchToExploreUrl({ lat: -26, lng: -65, bbox: [-65, -26, -65, -26] })).params)
    .toEqual({ lat: "-26", lng: "-65" });
});

it("descarta páginas inválidas sin aceptar prefijos numéricos", () => {
  expect(readPage("02")).toBe(2);
  for (const value of [null, "0", "-2", "2abc", "1.5", "99999999999999999"]) {
    expect(readPage(value)).toBe(1);
  }
});
