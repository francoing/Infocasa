import { readFileSync } from "node:fs";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UBICACIONES_NOA } from "@/data/ubicacionesNOA";
import { visibleMapProperties } from "@/features/explore/components/visibleMapProperties";
import { usePropertyForm } from "@/hooks/usePropertyForm";
import { findClosestLocation } from "@/features/property/propertyForm.helpers";
import { knownFailure } from "../helpers/knownFailure";

// Ubicaciones tal como están hoy en el catálogo (GET /locations, 2026-12-29).
const place = (id, province, department, city, neighborhood, latitude, longitude) =>
  ({ id, province, department, city, neighborhood, latitude, longitude, country: "Argentina" });
const LOCATIONS = [
  place(1, "Tucumán", "Capital", "San Miguel de Tucumán", "Barrio Norte", "-26.8241000", "-65.2226000"),
  place(2, "Tucumán", "Capital", "San Miguel de Tucumán", "Centro", "-26.8241000", "-65.2226000"),
  place(3, "Tucumán", "Capital", "San Miguel de Tucumán", "Barrio Sur", "-26.8241000", "-65.2226000"),
  place(28, "Jujuy", "Doctor Manuel Belgrano", "San Salvador de Jujuy", "Centro", "-24.1856000", "-65.2995000"),
  place(69, "Tucumán", "Lules", "El Manantial", null, "-26.8169104", "-65.2511558"),
];
vi.mock("@/hooks/usePropertyFormRefs", () => ({
  usePropertyFormRefs: () => ({ locations: LOCATIONS, propertyTypes: [], availableFeatures: [], loadingRefs: false }),
}));

const PIN = { latitude: -26.8299, longitude: -65.2042 };
let onSubmit;
beforeEach(() => { onSubmit = vi.fn(); });

function form({ province = "Tucumán", department = "Capital", pin, neighborhood = "" }) {
  const { result } = renderHook(() => usePropertyForm({ onSubmit }));
  act(() => result.current.handleProvinceChange({ target: { value: province } }));
  act(() => result.current.handleDepartmentChange({ target: { value: department } }));
  act(() => result.current.handleChange({ target: { name: "address", value: "San Martín 500" } }));
  act(() => result.current.handleChange({ target: { name: "neighborhood", value: neighborhood } }));
  if (pin) act(() => result.current.handleMapLocationChange(pin));
  return result;
}
const submit = (result) => act(() => { result.current.handleSubmit({ preventDefault() {} }); });

describe("publicar: coherencia entre dirección, ciudad y pin", () => {
  it("con todo coherente guarda la dirección y el pin elegidos", () => {
    submit(form({ pin: PIN }));
    const [payload] = onSubmit.mock.calls[0];
    expect(payload.get("address")).toBe("San Martín 500");
    expect(payload.get("latitude")).toBe(String(PIN.latitude));
  });

  knownFailure(5, "no deja publicar con dirección visible y sin pin", () => {
    submit(form({ neighborhood: "Centro" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  knownFailure(8, "no deja publicar en Tucumán un aviso con el pin en Salta", () => {
    submit(form({ pin: { latitude: -24.7821, longitude: -65.4232 } }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  knownFailure(8, "cambiar de provincia descarta el pin de la provincia anterior", () => {
    const result = form({ pin: PIN });
    act(() => result.current.handleProvinceChange({ target: { value: "Jujuy" } }));
    expect(result.current.formData.latitude).toBeNull();
  });

  knownFailure(9, "un pin en Barrio Sur no queda guardado como Barrio Norte", () => {
    expect(findClosestLocation(-26.8386, -65.2027, LOCATIONS).neighborhood).not.toBe("Barrio Norte");
  });

  knownFailure(10, "se puede publicar en San Salvador de Jujuy eligiendo su departamento", () => {
    const department = UBICACIONES_NOA.Jujuy.find((name) => name.includes("Manuel Belgrano"));
    expect(form({ province: "Jujuy", department }).current.filteredLocations).not.toHaveLength(0);
  });

  knownFailure(10, "se puede publicar en cualquier departamento de la lista (ej. Leales)", () => {
    submit(form({ department: "Leales", neighborhood: "Bella Vista", pin: { latitude: -27.0342, longitude: -65.3021 } }));
    expect(onSubmit).toHaveBeenCalled();
  });
});

describe("marketplace: mapa por departamento con la cartografía real", () => {
  const boundaries = JSON.parse(readFileSync("public/geo/noa/90-departments.json", "utf8"));
  const inDepartment = (name, properties) => visibleMapProperties(properties, {
    boundaries, hasAppliedArea: false, directLocationSearch: true,
    selection: { department: boundaries.features.find((f) => f.properties.name === name).properties.id },
  });

  it("un aviso exacto dentro del departamento se ve", () => {
    expect(inDepartment("Capital", [PIN])).toHaveLength(1);
  });

  knownFailure(2, "un aviso de El Manantial con dirección oculta aparece en Lules", () => {
    const { latitude, longitude } = LOCATIONS.at(-1);
    expect(inDepartment("Lules", [{ latitude, longitude, coordinatesExact: false }])).toHaveLength(1);
  });

  knownFailure(2, "un aviso de Yerba Buena con dirección oculta aparece en Yerba Buena", () => {
    expect(inDepartment("Yerba Buena", [{ latitude: -26.8402316, longitude: -65.2952711 }])).toHaveLength(1);
  });
});
