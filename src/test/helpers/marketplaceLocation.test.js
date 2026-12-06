import { describe, expect, it } from "vitest";
import { inventoryPlaces, marketplaceLocationFilters } from "@/features/search/marketplaceLocation.helpers";
import { findTerritory, indexTerritory } from "@/features/explore/components/noaTerritory.helpers";
import { filtersToUrlParams } from "@/features/search/search.helpers";

describe("buscador territorial de Marketplace", () => {
  it("encuentra localidades del inventario con avisos aunque no tengan coordenadas", () => {
    const locations = [
      { id: 1, city: "Villa de prueba", province: "Tucumán", department: "Capital", properties_count: 3 },
      { id: 2, city: "Villa de prueba", province: "Tucumán", department: "Capital", properties_count: 2 },
      { id: 3, city: "Villa de prueba", province: "Salta", department: "Capital", properties_count: 0 },
    ];
    const places = findTerritory(indexTerritory([], [], inventoryPlaces(locations)), "villa de prueba tucuman");
    expect(places).toHaveLength(1);
    const filters = marketplaceLocationFilters({ areaToken: "area-previa", minPrice: "100", neighborhood: "Barrio anterior" }, places[0]);
    expect(filters).toMatchObject({ areaToken: "", province: "Tucumán", department: "Capital",
      location: "Villa de prueba", minPrice: "100", neighborhood: "" });
    expect(filtersToUrlParams(filters).get("location")).toBe("Villa de prueba");
  });

  it("usa el contorno oficial del barrio y conserva los demás filtros al cambiar o quitar la ubicación", () => {
    const place = { id: "90084010-154", kind: "neighborhood", locality: "90084010",
      bounds: [-65.21, -26.84, -65.20, -26.82], point: [-65.206, -26.83] };
    const filters = marketplaceLocationFilters({ operation: "sale", province: "Salta", zone: "anterior" }, place);
    expect(filtersToUrlParams(filters).get("areaToken")).toBe("territory:90084010-neighborhoods:90084010-154");
    expect(filters).toMatchObject({ province: "", zone: "", operation: "sale" });
    expect(marketplaceLocationFilters(filters, null)).toMatchObject({ areaToken: "", lat: null, operation: "sale" });
  });

  it("busca San Miguel de Tucumán por su polígono si el inventario usa otro nombre", () => {
    const city = { id: "90084010", kind: "locality", province: "90", name: "San Miguel de Tucumán",
      provinceName: "Tucumán", departmentName: "Capital", bounds: [-65.28, -26.88, -65.14, -26.77] };
    const inventory = [{ city: "Villa Paridad QA", province: "Tucumán", department: "Capital", properties_count: 1 }];
    expect(marketplaceLocationFilters({}, city, inventory)).toMatchObject({
      areaToken: "territory:90-localities:90084010", location: "", province: "", department: "",
    });
    inventory.push({ city: "San Miguel de Tucuman", province: "Tucumán", department: "Capital", properties_count: 1 });
    expect(marketplaceLocationFilters({}, city, inventory)).toMatchObject({
      areaToken: "", location: "San Miguel de Tucumán",
    });
  });
});
