import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { usePropertyForm } from "@/hooks/usePropertyForm";
import { buildProperty } from "@/hooks/property.mappers";
import { buildPropertyPayload } from "@/features/property/propertyForm.helpers";

// Ubicaciones como las deja el importador CSV: la de ciudad (sin barrio) convive con las
// del seeder (con barrio) en el mismo departamento. Referencia estable (evita re-render en loop).
const CITY_LEVEL = { id: 99, province: "Tucumán", department: "Yerba Buena", city: "Yerba Buena", neighborhood: null, latitude: "-26.8402316", longitude: "-65.2952711" };
const SEEDED = { id: 4, province: "Tucumán", department: "Yerba Buena", city: "Yerba Buena", neighborhood: "Marcos Paz", latitude: "-26.8130000", longitude: "-65.3220000" };
const LOCATIONS = [SEEDED, CITY_LEVEL];

vi.mock("@/hooks/usePropertyFormRefs", () => ({
  usePropertyFormRefs: () => ({ locations: LOCATIONS, propertyTypes: [], availableFeatures: [], loadingRefs: false }),
}));

vi.mock("@/hooks/useDepartmentShapes", () => ({ useDepartmentShapes: () => null }));

// Propiedad importada tal como la devuelve GET /properties/{id} (borrador, ubicación de ciudad).
const imported = buildProperty({
  id: 10,
  title: "Casa importada",
  status: "draft",
  operation: "sale",
  price: { amount: 148000, currency: "USD" },
  coordinates: { lat: -26.8402316, lng: -65.2952711 },
  location: { id: 99, country: "Argentina", province: "Tucumán", department: "Yerba Buena", city: "Yerba Buena", neighborhood: null },
  images: [],
});

describe("Editar una propiedad importada (ubicación a nivel ciudad)", () => {
  it("abrir Editar y guardar mantiene la ubicación de ciudad", async () => {
    const { result } = renderHook(() => usePropertyForm({ initialData: imported, onSubmit: vi.fn() }));

    await waitFor(() => expect(result.current.selectedDepartment).toBe("Yerba Buena"));
    expect(result.current.selectedProvince).toBe("Tucumán");
    expect(result.current.formData.location_id).toBe(99);
    expect(result.current.filteredLocations.map((l) => l.id)).toContain(99);

    const payload = buildPropertyPayload(result.current.formData, result.current.selectedProvince, result.current.selectedDepartment);
    expect(payload.get("location_id")).toBe("99");
  });
});
