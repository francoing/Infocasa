import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi } from "vitest";
import SearchFilters from "@/features/search/components/SearchFilters";
import MarketplaceFilters from "@/features/search/components/MarketplaceFilters";

// Los filtros de ubicación usan React Query para consultar el catálogo territorial.
const renderWithClient = (ui) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
};

describe("SearchFilters — botón de cruce (onCrossView)", () => {
  const baseProps = {
    form: { province: "", operation: "" },
    setField: () => {},
    onApply: () => {},
    onReset: () => {},
    onClose: () => {},
  };

  it("renderiza el botón con el label dado y dispara onCrossView al click", () => {
    const onCrossView = vi.fn();
    renderWithClient(<SearchFilters {...baseProps} onCrossView={onCrossView} crossViewLabel="Ver listado" />);

    const btn = screen.getByRole("button", { name: /ver listado/i });
    expect(btn).toBeInTheDocument();

    fireEvent.click(btn);
    expect(onCrossView).toHaveBeenCalledTimes(1);
  });

  it("no renderiza el botón de cruce si no se pasa onCrossView", () => {
    renderWithClient(<SearchFilters {...baseProps} />);
    expect(screen.queryByRole("button", { name: /ver listado|ver en el mapa/i })).toBeNull();
  });

  it("abre el grupo de precio desde su acceso directo y aplica el filtro", () => {
    const onApply = vi.fn();
    const setField = vi.fn();
    renderWithClient(<SearchFilters {...baseProps} onApply={onApply} setField={setField} />);

    fireEvent.click(screen.getByRole("button", { name: "Precio" }));
    expect(screen.getByRole("dialog", { name: "Filtros de propiedades" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Precio", pressed: true })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Moneda" }), { target: { value: "ARS" } });
    expect(setField).toHaveBeenCalledWith("currency", "ARS");
    fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));
    expect(onApply).toHaveBeenCalledOnce();
  });
});

it("descarta los cambios cancelados y aplica solo el panel confirmado en Marketplace", async () => {
  const onApply = vi.fn();
  renderWithClient(<MarketplaceFilters applied={{ currency: "USD", maxPrice: "99999.99", operation: "sale" }}
    onApply={onApply} onReset={() => {}} onMap={() => {}} agencies={[]} propertyTypes={[]} locations={[]} />);
  const price = screen.getByRole("button", { name: /Precio/ });
  expect(price).toHaveTextContent("Hasta 99.999,99 USD");
  fireEvent.click(price);
  const panel = screen.getByRole("dialog", { name: "Precio" });
  fireEvent.change(within(panel).getByRole("combobox", { name: "Moneda" }), { target: { value: "ARS" } });
  fireEvent.click(within(panel).getByRole("button", { name: "Cancelar" }));
  await waitFor(() => expect(price).toHaveAttribute("aria-expanded", "false"));
  expect(onApply).not.toHaveBeenCalled();

  fireEvent.click(price);
  expect(within(panel).getByRole("combobox", { name: "Moneda" })).toHaveValue("USD");
  fireEvent.click(within(panel).getByRole("button", { name: "Limpiar grupo" }));
  fireEvent.click(within(panel).getByRole("button", { name: "Aplicar filtros" }));
  expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ currency: "", operation: "sale" }));
});

it("busca barrios dentro del panel y aplica únicamente el barrio elegido", () => {
  const onApply = vi.fn();
  const location = { province: "Tucumán", department: "Capital", city: "San Miguel de Tucumán" };
  const locations = [
    { ...location, id: 1, neighborhood: "Barrio Norte" },
    { ...location, id: 2, neighborhood: "Barrio Sur" },
    { ...location, id: 3, city: "Yerba Buena", neighborhood: "Norte Chico" },
  ];
  renderWithClient(<MarketplaceFilters applied={{ province: location.province, location: location.city, neighborhood: "Barrio Sur" }}
    onApply={onApply} onReset={() => {}} onMap={() => {}} agencies={[]} propertyTypes={[]} locations={locations} />);

  fireEvent.click(screen.getByRole("button", { name: /Ubicación/ }));
  const panel = within(screen.getByRole("dialog", { name: "Ubicación" }));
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
  expect(panel.queryByRole("listbox")).toBeNull();
  expect(onApply).not.toHaveBeenCalled();

  fireEvent.click(panel.getByRole("button", { name: "Aplicar filtros" }));
  expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ location: location.city, neighborhood: "Barrio Norte" }));
});
