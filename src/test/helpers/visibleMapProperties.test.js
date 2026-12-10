import { describe, expect, it } from "vitest";
import { countLocatedProperties, geometryContainsPoint, visibleMapProperties } from "@/features/explore/components/visibleMapProperties";

const square = (x, y) => [[x, y], [x + 4, y], [x + 4, y + 4], [x, y + 4], [x, y]];
const boundaries = { features: [
  { properties: { id: "capital" }, geometry: { type: "MultiPolygon", coordinates: [
    [square(0, 0), [[1, 1], [3, 1], [3, 3], [1, 3], [1, 1]]], [square(10, 10)],
  ] } },
  { properties: { id: "otro" }, geometry: { type: "Polygon", coordinates: [square(20, 20)] } },
] };
const properties = [
  { id: 1, longitude: 0.5, latitude: 0.5 },
  { id: 2, longitude: 2, latitude: 2 },
  { id: 3, longitude: 11, latitude: 11 },
  { id: 4, longitude: 21, latitude: 21 },
  { id: 5, longitude: null, latitude: null },
];
const markers = (selection, opts) => visibleMapProperties(properties, { selection, boundaries, ...opts });

describe("Marcadores al explorar el mapa", () => {
  it("mantiene el mapa limpio en la vista general y al abrir solo una provincia", () => {
    expect(markers({})).toEqual([]);
    expect(markers({ province: "90" })).toEqual([]);
    expect(markers({ province: "90", filterFocus: true })).toEqual([]);
    expect(markers({ province: "90", department: "sin-geometría" })).toEqual([]);
  });

  it("muestra solo puntos del departamento, incluidos polígonos separados pero no sus huecos", () => {
    expect(markers({ province: "90", department: "capital" }).map(({ id }) => id)).toEqual([1, 3]);
    expect(markers({ province: "90", department: "otro" }).map(({ id }) => id)).toEqual([4]);
    expect(markers({ province: "90", department: "capital" }, { boundaries: undefined })).toEqual([]);
  });

  it("cuenta coordenadas reales y no cuenta dos veces un punto cubierto por varias geometrías", () => {
    const collection = { type: "GeometryCollection", geometries: boundaries.features.map((item) => item.geometry) };
    expect(properties.filter((point) => geometryContainsPoint(collection, point)).map(({ id }) => id)).toEqual([1, 3, 4]);
    expect(countLocatedProperties([properties[0], properties[4], { latitude: NaN, longitude: 1 }])).toBe(1);
  });

  it("respeta el área aplicada, incluso fuera de un departamento seleccionado", () => {
    expect(markers({ province: "90", department: "capital" }, { hasAppliedArea: true })).toBe(properties);
    expect(markers({ overview: true }, { hasAppliedArea: true })).toBe(properties);
  });

  it("conserva los resultados de enlaces y filtros con una búsqueda geográfica concreta", () => {
    expect(markers({ province: "90", filterFocus: true }, { directLocationSearch: true })).toBe(properties);
    expect(markers({ province: "90" }, { directLocationSearch: true })).toEqual([]);
  });
});
