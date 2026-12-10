import React from "react";
import { act, render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, it, expect, vi } from "vitest";
import { api } from "@/api/api";
import SearchFilters from "@/features/search/components/SearchFilters";
import ExploreFilterControls from "@/features/explore/components/ExploreFilterControls";
import { readFilters } from "@/features/search/search.helpers";

vi.mock("@/api/api", async (importOriginal) => ({
  ...await importOriginal(),
  api: { get: vi.fn(), post: vi.fn() },
}));

function renderFilters(props = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const onApply = vi.fn();
  render(<QueryClientProvider client={client}>
    <MemoryRouter><SearchFilters applied={readFilters(new URLSearchParams())} onApply={onApply} {...props} /></MemoryRouter>
  </QueryClientProvider>);
  return onApply;
}

function openFilters(name = /^Filtros\b/) {
  fireEvent.click(screen.getByRole("button", { name }));
  return within(screen.getByRole("dialog", { name: "Filtros" }));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Panel unificado de filtros", () => {
  it("selecciona una de las tres operaciones sin perder los demás filtros", async () => {
    const onApply = renderFilters({ applied: { areaToken: "polygon", operation: "sale", minPrice: "5000" } });
    const panel = openFilters();
    expect(panel.getByRole("button", { name: "Comprar" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(panel.getByRole("button", { name: "Alquilar" }));
    expect(panel.getByRole("button", { name: "Alquilar" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(panel.getByRole("button", { name: "Temporario" }));
    expect(onApply).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({
      operation: "temporary_rent", areaToken: "polygon", minPrice: "5000",
    }));
  });

  it("agrega los filtros de IA al borrador antes de modificar resultados", async () => {
    vi.stubEnv("VITE_TEXT_SEARCH_ENABLED", "true");
    api.post.mockResolvedValueOnce({ data: {
      needs_clarification: false, filters: { city: "San Miguel de Tucumán", province: "Tucumán", bedrooms_min: 2 },
    } });
    const onApply = renderFilters({ applied: { ...readFilters(new URLSearchParams()), operation: "rent", areaToken: "polygon" } });
    const panel = openFilters();
    const query = panel.getByRole("textbox", { name: "Buscar con IA" });
    expect(query).toBeVisible();
    fireEvent.change(query, { target: { value: "dos dormitorios en San Miguel de Tucumán" } });
    fireEvent.click(panel.getByRole("button", { name: "Buscar con IA" }));
    expect(await panel.findByText(/Sugerencias agregadas/)).toBeInTheDocument();
    expect(onApply).not.toHaveBeenCalled();
    expect(query).toHaveValue("dos dormitorios en San Miguel de Tucumán");
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({
      operation: "rent", location: "San Miguel de Tucumán", province: "Tucumán", bedroomsMin: "2", areaToken: "polygon",
    }));
  });

  it("dicta en español y prepara los filtros sin otro clic al finalizar la voz", async () => {
    vi.stubEnv("VITE_TEXT_SEARCH_ENABLED", "true");
    vi.stubGlobal("isSecureContext", true);
    let mic;
    vi.stubGlobal("SpeechRecognition", class {
      constructor() { mic = this; }
      start() { this.onstart(); }
      abort() {}
    });
    api.post.mockClear().mockResolvedValueOnce({ data: {
      needs_clarification: false, filters: { bedrooms_min: 2 },
    } });

    const onApply = renderFilters();
    const panel = openFilters();
    fireEvent.click(panel.getByRole("button", { name: "Dictar búsqueda" }));
    expect(mic.lang).toBe("es-AR");
    expect(panel.getByText("Escuchando…")).toBeVisible();
    act(() => mic.onresult({ results: [Object.assign([{ transcript: "Dos dormitorios" }], { isFinal: true })] }));
    expect(api.post).not.toHaveBeenCalled();
    act(() => mic.onend());
    expect(await panel.findByText(/Sugerencias agregadas/)).toBeVisible();
    expect(panel.getByRole("textbox", { name: "Buscar con IA" })).toHaveValue("Dos dormitorios");
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.click(panel.getByRole("button", { name: "Limpiar filtros" }));
    expect(panel.getByRole("textbox", { name: "Buscar con IA" })).toHaveValue("");
    expect(panel.queryByText(/Sugerencias agregadas/)).not.toBeInTheDocument();
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ bedroomsMin: "" }));
  });

  it("permite escribir cuando el navegador no ofrece dictado", () => {
    vi.stubEnv("VITE_TEXT_SEARCH_ENABLED", "true");
    vi.stubGlobal("SpeechRecognition", undefined);
    vi.stubGlobal("webkitSpeechRecognition", undefined);
    renderFilters();
    const panel = openFilters();
    expect(panel.queryByRole("button", { name: "Dictar búsqueda" })).not.toBeInTheDocument();
    expect(panel.getByText(/Podés escribir tu búsqueda/)).toBeVisible();
    expect(panel.getByRole("textbox", { name: "Buscar con IA" })).toBeEnabled();
  });

  it("abre la operación desde el panel del mapa y conserva el área al confirmar", () => {
    const applied = { ...readFilters(new URLSearchParams()), areaToken: "poligono", operation: "sale" };
    const onApply = renderFilters({ applied, resultCount: 8,
      renderControls: (dialog) => <ExploreFilterControls {...dialog} applied={applied} propertyTypes={[]} /> });
    const controls = screen.getByRole("group", { name: "Accesos rápidos a los filtros" });
    expect(within(controls).getByRole("button", { name: "Propiedad" })).toBeVisible();
    expect(within(controls).getByRole("button", { name: "Operación: Comprar" })).toBeVisible();
    const panel = openFilters("Operación: Comprar");
    expect(panel.getByRole("heading", { name: "Operación", exact: true })).toHaveFocus();
    fireEvent.click(panel.getByRole("button", { name: "Alquilar" }));
    expect(onApply).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ operation: "rent", areaToken: "poligono" }));
  });

  it("preserva la búsqueda confirmada al pasar de vista", () => {
    const onCrossView = vi.fn();
    const applied = { operation: "sale", areaToken: "area-activa", currency: "USD" };
    renderFilters({ applied, onCrossView, crossViewLabel: "Ver listado" });
    fireEvent.click(screen.getByRole("button", { name: /ver listado/i }));
    expect(onCrossView).toHaveBeenCalledWith(applied);
  });

  it("muestra todos los grupos juntos, sin aplicar hasta confirmar", () => {
    const onApply = renderFilters({ resultCount: 32 });
    const panel = openFilters("Precio");
    expect(panel.getByRole("region", { name: "¿Dónde buscás?" })).toBeInTheDocument();
    expect(panel.getByRole("group", { name: "Operación" })).toBeInTheDocument();
    expect(panel.getByRole("button", { name: "Mostrar 32 propiedades" })).toBeInTheDocument();
    fireEvent.change(panel.getByRole("combobox", { name: "Moneda" }), { target: { value: "ARS" } });
    fireEvent.click(panel.getByRole("checkbox", { name: "Acepta mascotas" }));
    expect(onApply).not.toHaveBeenCalled();
    expect(panel.queryByText(/mostrar 32/i)).toBeNull();
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledOnce();
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ currency: "ARS", petsAllowed: true }));
  });

  it("descarta cambios al cerrar y limpiar solo modifica el borrador", async () => {
    const onApply = renderFilters({ applied: { currency: "USD", maxPrice: "99999.99", operation: "sale", sort: "price_asc", areaToken: "polygon" } });
    const price = screen.getByRole("button", { name: /Hasta 99.999,99 USD/ });
    fireEvent.click(price);
    let panel = within(screen.getByRole("dialog"));
    fireEvent.click(panel.getByRole("button", { name: "Limpiar filtros" }));
    expect(panel.getByRole("combobox", { name: "Moneda" })).toHaveValue("");
    fireEvent.click(panel.getByRole("button", { name: "Cerrar filtros" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.click(price);
    panel = within(screen.getByRole("dialog"));
    expect(panel.getByRole("combobox", { name: "Moneda" })).toHaveValue("USD");
    fireEvent.click(panel.getByRole("button", { name: "Limpiar filtros" }));
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ currency: "", operation: "", sort: "price_asc", areaToken: "" }));
  });

  it("impide confirmar un rango inválido y conserva el área al cambiar solo el precio", () => {
    const onApply = renderFilters({ applied: { areaToken: "polygon", minPrice: "100", maxPrice: "200" } });
    const panel = openFilters(/100.*200/);
    fireEvent.change(panel.getByRole("spinbutton", { name: "Precio máximo" }), { target: { value: "50" } });
    expect(panel.getByRole("alert")).toHaveTextContent("El máximo debe ser mayor o igual al mínimo");
    expect(panel.getByRole("button", { name: "Aplicar filtros" })).toBeDisabled();
    fireEvent.change(panel.getByRole("spinbutton", { name: "Precio máximo" }), { target: { value: "250" } });
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ areaToken: "polygon", maxPrice: "250" }));
  });

  it("actualiza el total del borrador sin enviar cambios al buscador", async () => {
    const apiGet = api.get.mockResolvedValue({ meta: { total: 12 } });
    try {
      const onApply = renderFilters({ resultCount: 32 });
      const panel = openFilters();
      fireEvent.change(panel.getByRole("combobox", { name: "Moneda" }), { target: { value: "ARS" } });
      expect(panel.queryByRole("button", { name: "Mostrar 32 propiedades" })).toBeNull();
      expect(await panel.findByRole("button", { name: "Mostrar 12 propiedades" })).toBeInTheDocument();
      expect(apiGet).toHaveBeenCalledWith(expect.stringMatching(/^\/properties\/search\?.*currency=ARS/));
      expect(onApply).not.toHaveBeenCalled();
    } finally {
      apiGet.mockReset();
    }
  });

  it("busca barrios dentro del panel y aplica Barrio Norte, no Norte Chico", () => {
    const location = { province: "Tucumán", department: "Capital", city: "San Miguel de Tucumán" };
    const locations = [
      { ...location, id: 1, neighborhood: "Barrio Norte" },
      { ...location, id: 2, neighborhood: "Barrio Sur" },
      { ...location, id: 3, city: "Yerba Buena", neighborhood: "Norte Chico" },
    ];
    const onApply = renderFilters({ applied: { province: location.province, location: location.city, neighborhood: "Barrio Sur" }, locations });
    const panel = openFilters();
    const neighborhood = panel.getByRole("combobox", { name: "Barrio" });
    expect(neighborhood).toHaveValue("Barrio Sur");
    fireEvent.change(neighborhood, { target: { value: "nór" } });
    const list = within(panel.getByRole("listbox"));
    expect(list.getAllByRole("option")).toHaveLength(1);
    expect(list.getByRole("option", { name: /Barrio Norte/ })).toBeInTheDocument();
    fireEvent.blur(neighborhood);
    expect(neighborhood).toHaveValue("Barrio Sur");
    fireEvent.change(neighborhood, { target: { value: "norte" } });
    fireEvent.keyDown(neighborhood, { key: "ArrowDown" });
    fireEvent.keyDown(neighborhood, { key: "Enter" });
    expect(neighborhood).toHaveValue("Barrio Norte");
    expect(onApply).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ location: location.city, neighborhood: "Barrio Norte" }));
  });
});
