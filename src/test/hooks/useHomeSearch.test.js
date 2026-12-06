import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useHomeSearch } from "@/hooks/useHomeSearch";

// Mocks explícitos (el setup no auto-mockea nada — ver src/test/setup.js).
const useUserProvinceMock = vi.fn();
vi.mock("@/hooks/useUserProvince", () => ({
  useUserProvince: (...args) => useUserProvinceMock(...args),
}));

vi.mock("@/hooks/useLocationSearch", () => ({
  useLocationSearch: () => ({
    suggestions: [],
    loading: false,
    setQuery: vi.fn(),
    clearSuggestions: vi.fn(),
  }),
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

  it("dirección cargada sin verificar → navega directo al listado, sin gate ni flag", () => {
    const { result } = renderHook(() => useHomeSearch());

    act(() => result.current.setInputValue("Yerba Buena"));
    act(() => result.current.handleSearch({ preventDefault: () => {} }));

    expect(result.current.gate.open).toBe(false);
    const url = new URL(navigateMock.mock.lastCall[0], "http://localhost");
    expect(url.pathname).toBe("/search");
    expect(Object.fromEntries(url.searchParams)).toEqual({ operation: "sale", location: "Yerba Buena" });
    expect(sessionStorage.getItem("infocasa_location_verified")).toBeNull();
  });

  it("dirección cargada sin verificar + 'Buscar en Mapa' → navega directo a /explore", () => {
    const { result } = renderHook(() => useHomeSearch());

    act(() => result.current.setInputValue("Tafi Viejo"));
    act(() => result.current.handleMapExplore());

    expect(result.current.gate.open).toBe(false);
    const url = new URL(navigateMock.mock.lastCall[0], "http://localhost");
    expect(url.pathname).toBe("/explore");
    expect(Object.fromEntries(url.searchParams)).toEqual({ operation: "sale", location: "Tafi Viejo" });
    expect(sessionStorage.getItem("infocasa_location_verified")).toBeNull();
  });

  it("envía el mismo precio máximo y la provincia seleccionada a ambas vistas", () => {
    const { result } = renderHook(() => useHomeSearch());
    act(() => {
      result.current.setMaxPrice("90000");
      result.current.selectSuggestion({ city: "San Miguel", state: "Tucumán", lat: -26.8, lon: -65.2 });
    });
    act(() => result.current.handleSearch({ preventDefault: () => {} }));
    act(() => result.current.handleMapExplore());
    const [list, map] = navigateMock.mock.calls.map(([url]) => new URL(url, "http://localhost").searchParams);
    expect([...list]).toEqual([...map]);
    expect(map.get("maxPrice")).toBe("90000");
    expect(map.get("province")).toBe("Tucumán");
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
