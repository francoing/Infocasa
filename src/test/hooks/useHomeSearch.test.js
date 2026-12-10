import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useHomeSearch } from "@/hooks/useHomeSearch";

// Mocks explícitos (el setup no auto-mockea nada — ver src/test/setup.js).
const useUserProvinceMock = vi.fn();
vi.mock("@/hooks/useUserProvince", () => ({
  useUserProvince: (...args) => useUserProvinceMock(...args),
}));

vi.mock("@/hooks/useNoaCatalog", () => ({
  useNoaManifest: () => ({ data: { provinces: [
    { id: "90", kind: "province", name: "Tucumán", point: [-65.2, -26.8] },
    { id: "66", kind: "province", name: "Salta", point: [-65.4, -24.8] },
  ] } }),
  useNoaPlaceSearch: () => ({ loading: false, error: false, places: [
    { id: "90084", name: "Capital", kind: "department", province: "90", point: [-65.2, -26.8] },
    { id: "66028", name: "Capital", kind: "department", province: "66", point: [-65.4, -24.8] },
    { id: "city", name: "San Miguel de Tucumán", kind: "locality", province: "90", department: "90084", point: [-65.2, -26.8] },
    { id: "city2", name: "Yerba Buena", kind: "locality", province: "90", point: [-65.3, -26.8] },
    { id: "bn", name: "Norte", kind: "neighborhood", province: "90", department: "90084", locality: "city", point: [-65.2, -26.8] },
    { id: "cn", name: "Costanera Norte", kind: "neighborhood", province: "90", department: "90084", locality: "city", point: [-65.2, -26.8] },
  ] }),
}));

vi.mock("@/hooks/usePropertyFormRefs", () => ({
  usePropertyFormRefs: () => ({ propertyTypes: [] }),
}));

const navigateMock = vi.fn();
vi.mock("react-router-dom", () => ({
  useNavigate: () => navigateMock,
}));

const idleGateState = {
  status: "idle",
  province: null,
  error: null,
  checkProvince: vi.fn(),
  reset: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  useUserProvinceMock.mockReturnValue(idleGateState);
});

describe("useHomeSearch — gate de ubicación", () => {
  it("trigger sin ubicación verificada → abre el gate, no navega", () => {
    const { result } = renderHook(() => useHomeSearch());

    act(() => result.current.handleSearch({ preventDefault: () => {} }));

    expect(result.current.gate.open).toBe(true);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("trigger con ubicación ya verificada (sessionStorage) → navega sin abrir el gate", () => {
    sessionStorage.setItem("infocasa_location_verified", "true");
    const { result } = renderHook(() => useHomeSearch());

    act(() => result.current.handleSearch({ preventDefault: () => {} }));

    expect(result.current.gate.open).toBe(false);
    expect(navigateMock).toHaveBeenCalledWith("/search?operation=sale");
  });

  it("sessionStorage 'true' al montar → arranca verificado, sin gate", () => {
    sessionStorage.setItem("infocasa_location_verified", "true");
    const { result } = renderHook(() => useHomeSearch());

    expect(result.current.gate.open).toBe(false);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("resolución 'allowed' → cierra el gate, persiste el flag y navega al listado", async () => {
    const { result, rerender } = renderHook(() => useHomeSearch());

    act(() => result.current.handleSearch({ preventDefault: () => {} }));
    expect(result.current.gate.open).toBe(true);

    useUserProvinceMock.mockReturnValue({ ...idleGateState, status: "allowed", province: "Tucumán" });
    await act(async () => rerender());

    expect(result.current.gate.open).toBe(false);
    expect(sessionStorage.getItem("infocasa_location_verified")).toBe("true");
    expect(navigateMock).toHaveBeenCalledWith("/search?operation=sale");
  });

  it("resolución 'allowed' tras 'Buscar en Mapa' → navega a /explore (acción pendiente 'map')", async () => {
    const { result, rerender } = renderHook(() => useHomeSearch());

    act(() => result.current.handleMapExplore());
    expect(result.current.gate.open).toBe(true);

    useUserProvinceMock.mockReturnValue({ ...idleGateState, status: "allowed", province: "Tucumán" });
    await act(async () => rerender());

    expect(navigateMock).toHaveBeenCalledWith("/explore?operation=sale");
  });

  it("pasa Barrio Norte como barrio exacto a listado y mapa sin perder operación ni tipo", () => {
    const { result } = renderHook(() => useHomeSearch());
    act(() => {
      result.current.setInputValue("barrio norte");
      result.current.setOperation("Alquilar");
      result.current.setPropertyTypeId("2");
      result.current.setMaxPrice("90000");
    });
    act(() => result.current.handleSearch({ preventDefault: () => {} }));
    act(() => result.current.handleMapExplore());
    const [list, map] = navigateMock.mock.calls.map(([url]) => new URL(url, "http://localhost"));
    expect(list.pathname).toBe("/search");
    expect(map.pathname).toBe("/explore");
    expect([...list.searchParams]).toEqual([...map.searchParams]);
    expect(Object.fromEntries(map.searchParams)).toMatchObject({
      location: "San Miguel de Tucumán", province: "Tucumán", department: "Capital",
      neighborhood: "Norte", exactNeighborhood: "1", maxPrice: "90000", propertyTypeId: "2", operation: "rent",
    });
    expect(result.current.gate.open).toBe(false);
  });

  it("reconoce provincia sin tilde y no la manda como ciudad", () => {
    const { result } = renderHook(() => useHomeSearch());
    act(() => result.current.setInputValue("Tucuman"));
    act(() => result.current.handleSearch({ preventDefault: () => {} }));
    const url = new URL(navigateMock.mock.lastCall[0], "http://localhost");
    expect(url.searchParams.get("province")).toBe("Tucumán");
    expect(url.searchParams.get("location")).toBeNull();
  });

  it("no adivina un departamento repetido y permite seleccionar uno", () => {
    const { result } = renderHook(() => useHomeSearch());
    act(() => result.current.setInputValue("Capital"));
    act(() => result.current.handleMapExplore());
    expect(navigateMock).not.toHaveBeenCalled();
    expect(result.current.locationHint).toContain("sugerencias");
    act(() => result.current.choosePlace(result.current.catalog.find((place) => place.id === "66028")));
    act(() => result.current.handleMapExplore());
    expect(new URL(navigateMock.mock.lastCall[0], "http://localhost").searchParams.get("province")).toBe("Salta");
  });

  it("resuelve el barrio junto con su provincia sin elegir un barrio parecido", () => {
    const { result } = renderHook(() => useHomeSearch());
    act(() => result.current.setInputValue("Barrio Norte, Tucuman"));
    act(() => result.current.handleMapExplore());
    expect(new URL(navigateMock.mock.lastCall[0], "http://localhost").searchParams.get("neighborhood")).toBe("Norte");
  });

  it("no envía texto desconocido como si fuera una ciudad", () => {
    const { result } = renderHook(() => useHomeSearch());
    act(() => result.current.setInputValue("ubicación inexistente"));
    act(() => result.current.handleSearch({ preventDefault: () => {} }));
    expect(navigateMock).not.toHaveBeenCalled();
    expect(result.current.locationHint).toContain("ubicación");
  });

  it.each(["blocked", "denied", "error"])(
    "resolución '%s' y cierre → no navega y NO resetea la pestaña de operación",
    (status) => {
      const { result, rerender } = renderHook(() => useHomeSearch());

      // El usuario elige la pestaña "Alquilar" antes de buscar.
      act(() => result.current.setOperation("Alquilar"));
      act(() => result.current.handleSearch({ preventDefault: () => {} }));
      expect(result.current.gate.open).toBe(true);

      useUserProvinceMock.mockReturnValue({ ...idleGateState, status, error: "falló" });
      act(() => rerender());

      // Solo 'allowed' cierra y navega: acá el gate sigue abierto y no hubo navegación.
      expect(result.current.gate.open).toBe(true);
      expect(navigateMock).not.toHaveBeenCalled();

      act(() => result.current.gate.onClose());

      expect(result.current.gate.open).toBe(false);
      // Fix #3: cerrar el gate NO resetea la operación elegida.
      expect(result.current.operation).toBe("Alquilar");
      expect(sessionStorage.getItem("infocasa_location_verified")).toBeNull();
    }
  );
});
