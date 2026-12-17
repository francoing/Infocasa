import React from "react";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import AdminPropertiesTab from "@/features/dashboard/components/AdminPropertiesTab";

vi.mock("@/hooks/useAdminMetrics", () => ({
  useDebouncedValue: (v) => v,
  useMetricFilterOptions: () => ({ data: null }),
  useAdminPropertiesList: () => ({
    isLoading: false,
    isFetching: false,
    data: {
      items: [{ id: 42, title: "Casa en Yerba Buena", location: "Yerba Buena", owner: { name: "Ana" }, price: 1000, priceCurrency: "USD", status: "published" }],
      meta: { total: 1, current_page: 1, last_page: 1 },
    },
  }),
}));

describe("Admin: editar propiedades desde Moderación", () => {
  it("cada fila tiene Ver, Editar y Eliminar; Editar abre el formulario de esa propiedad", () => {
    render(
      <MemoryRouter>
        <AdminPropertiesTab onDeleteProperty={vi.fn()} />
      </MemoryRouter>
    );
    const row = screen.getByText("Casa en Yerba Buena").closest("tr");
    expect(within(row).getByRole("link", { name: "Editar" })).toHaveAttribute("href", "/dashboard/properties/edit/42");
    expect(within(row).getByRole("link", { name: "Ver" })).toHaveAttribute("href", "/property/42");
    expect(within(row).getByRole("button", { name: "Eliminar" })).toBeInTheDocument();
  });
});
