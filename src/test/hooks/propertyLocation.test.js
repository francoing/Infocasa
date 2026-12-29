import { readFileSync } from "node:fs";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UBICACIONES_NOA } from "@/data/ubicacionesNOA";
import { visibleMapProperties } from "@/features/explore/components/visibleMapProperties";
import { usePropertyForm } from "@/hooks/usePropertyForm";
import { findClosestLocation } from "@/features/property/propertyForm.helpers";

// Ubicaciones como quedan después de `properties:correct-locations` (spec back properties/location_integrity).
const place = (id, province, department, city, neighborhood, latitude, longitude) =>
  ({ id, province, department, city, neighborhood, latitude, longitude, country: "Argentina" });
const LOCATIONS = [
  place(1, "Tucumán", "Capital", "San Miguel de Tucumán", "Barrio Norte", "-26.8241000", "-65.2226000"),
  place(2, "Tucumán", "Capital", "San Miguel de Tucumán", "Centro", "-26.8241000", "-65.2226000"),
  place(3, "Tucumán", "Capital", "San Miguel de Tucumán", "Barrio Sur", "-26.8241000", "-65.2226000"),
  place(28, "Jujuy", "Doctor Manuel Belgrano", "San Salvador de Jujuy", "Centro", "-24.1856000", "-65.2995000"),
  place(69, "Tucumán", "Lules", "El Manantial", null, "-26.8480500", "-65.2818600"),
  place(90, "Tucumán", "Leales", "Bella Vista", null, "-27.0342000", "-65.3021000"),
];
vi.mock("@/hooks/usePropertyFormRefs", () => ({
  usePropertyFormRefs: () => ({ locations: LOCATIONS, propertyTypes: [], availableFeatures: [], loadingRefs: false }),
}));

const PIN = { latitude: -26.8299, longitude: -65.2042 };
vi.mock("@/hooks/useDepartmentShapes", async () => {
  const { readFileSync: read } = await import("node:fs");
  const { departments } = JSON.parse(read("public/geo/noa/department-shapes.json", "utf8"));
  return { useDepartmentShapes: () => departments };
});
let onSubmit;
beforeEach(() => { onSubmit = vi.fn(); });

function form({ province = "Tucumán", department = "Capital", pin, neighborhood = "", confirm = true }) {
  const { result } = renderHook(() => usePropertyForm({ onSubmit }));
  act(() => result.current.handleProvinceChange({ target: { value: province } }));
  act(() => result.current.handleDepartmentChange({ target: { value: department } }));
  act(() => result.current.handleChange({ target: { name: "address", value: "San Martín 500" } }));
  act(() => result.current.handleChange({ target: { name: "neighborhood", value: neighborhood } }));
  if (pin) act(() => result.current.handleMapLocationChange(pin));
  if (pin && confirm) act(() => result.current.confirmPin());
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

  it("no deja publicar con dirección visible y sin pin", () => {
    submit(form({ neighborhood: "Centro" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("no deja publicar sin confirmar el pin, y moverlo o cambiar la dirección obliga a confirmarlo de nuevo", () => {
    const result = form({ pin: PIN, confirm: false });
    submit(result);
    expect(result.current.formError).toMatch(/El pin está bien/);
    act(() => result.current.confirmPin());
    act(() => result.current.handleChange({ target: { name: "address", value: "San Martín 600" } }));
    submit(result);
    act(() => result.current.confirmPin());
    act(() => result.current.handleMapLocationChange({ latitude: -26.83, longitude: -65.205 }));
    submit(result);
    expect(onSubmit).not.toHaveBeenCalled();
    act(() => result.current.confirmPin());
    submit(result);
    expect(onSubmit.mock.calls[0][0].get("location_confirmed")).toBe("1");
  });

  it("editar otra cosa de un aviso con pin no pide confirmar ni lo da por confirmado", () => {
    const initialData = { title: "Casa", province: "Tucumán", department: "Capital", address: "San Martín 500", location_id: 1, ...PIN, images: [] };
    const { result } = renderHook(() => usePropertyForm({ onSubmit, initialData }));
    act(() => result.current.handleChange({ target: { name: "price", value: "5" } }));
    submit(result);
    expect(onSubmit.mock.calls[0][0].has("location_confirmed")).toBe(false);
  });

  it("no deja publicar en Tucumán un aviso con el pin en Salta", () => {
    submit(form({ pin: { latitude: -24.7821, longitude: -65.4232 } }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("cambiar de provincia descarta el pin de la provincia anterior", () => {
    const result = form({ pin: PIN });
    act(() => result.current.handleProvinceChange({ target: { value: "Jujuy" } }));
    expect(result.current.formData.latitude).toBeNull();
  });

  it("un pin en Barrio Sur no queda guardado como Barrio Norte", () => {
    expect(findClosestLocation(-26.8386, -65.2027, LOCATIONS).neighborhood).not.toBe("Barrio Norte");
  });

  it("se puede publicar en San Salvador de Jujuy eligiendo su departamento", () => {
    const department = UBICACIONES_NOA.Jujuy.find((name) => name.includes("Manuel Belgrano"));
    expect(form({ province: "Jujuy", department }).current.filteredLocations).not.toHaveLength(0);
  });

  it("se puede publicar en cualquier departamento de la lista (ej. Leales)", () => {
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

  it("un aviso de El Manantial con dirección oculta aparece en Lules", () => {
    const { latitude, longitude } = LOCATIONS.find((l) => l.city === "El Manantial");
    expect(inDepartment("Lules", [{ latitude, longitude, coordinatesExact: false }])).toHaveLength(1);
  });

  it("un aviso de Yerba Buena con dirección oculta aparece en Yerba Buena", () => {
    expect(inDepartment("Yerba Buena", [{ latitude: -26.81216, longitude: -65.29817 }])).toHaveLength(1);
  });
});
