import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import PublicarGratisPage from "@/features/auth/pages/PublicarGratisPage";
import PlanFundadorPage from "@/features/auth/pages/PlanFundadorPage";
import { mergePlanPrices } from "@/hooks/usePlanPrices";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock("@/api/api", () => ({
  API_BASE_URL: "http://api.test/api/v1",
  api: { get },
}));

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));

let queryClient;

const wrap = (ui) =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );

// Intl es-AR usa espacio duro entre "$" y el número: comparar sin espacios.
const hasPrice = (amount) =>
  screen.queryAllByText((_, el) => el?.tagName === "DIV" && el.textContent.replace(/\s/g, "").startsWith(`$${amount}`)).length > 0;

describe("Landings de planes — precios desde la API", () => {
  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    get.mockReset();
  });

  it("Publicar gratis muestra el precio que manda la API (planes de dueño)", async () => {
    get.mockResolvedValue({ data: [{ id: 2, price: "13500.00" }, { id: 3, price: 27000 }] });
    wrap(<PublicarGratisPage />);

    await waitFor(() => expect(hasPrice("13.500")).toBe(true));
    expect(hasPrice("27.000")).toBe(true);
    expect(get).toHaveBeenCalledWith("/plans", { params: undefined });
    expect(screen.getAllByText(/por 30 días/).length).toBe(2);
    expect(screen.queryByText(/\/mes/)).toBeNull();
  });

  it("Plan Fundador pide los planes de inmobiliaria y cae al precio fijo si la API falla", async () => {
    get.mockRejectedValue(new Error("network"));
    wrap(<PlanFundadorPage />);

    await waitFor(() => expect(get).toHaveBeenCalledWith("/plans", { params: { target_role: "agent" } }));
    expect(hasPrice("40.000")).toBe(true);
    expect(hasPrice("80.000")).toBe(true);
    expect(hasPrice("160.000")).toBe(true);
    expect(screen.getAllByText(/por 30 días/).length).toBe(3);
    expect(screen.getAllByText(/6 meses/).length).toBeGreaterThan(0);
  });

  it("Plan Fundador usa el precio de la API cuando llega", async () => {
    get.mockResolvedValue({ data: [{ id: 5, price: 41000 }, { id: 6, price: 82000 }, { id: 7, price: 164000 }] });
    wrap(<PlanFundadorPage />);

    await waitFor(() => expect(hasPrice("41.000")).toBe(true));
    expect(hasPrice("82.000")).toBe(true);
    expect(hasPrice("164.000")).toBe(true);
  });
});

describe("mergePlanPrices", () => {
  const fallback = { 2: 12000, 3: 24000 };

  it("pisa solo los ids conocidos con precio numérico", () => {
    expect(mergePlanPrices([{ id: 2, price: "15000.00" }, { id: 9, price: 1 }, { id: 3, price: null }], fallback)).toEqual({
      2: 15000,
      3: 24000,
    });
  });

  it("sin datos devuelve el fallback", () => {
    expect(mergePlanPrices(undefined, fallback)).toEqual(fallback);
    expect(mergePlanPrices([{ id: 2, price: "abc" }], fallback)).toEqual(fallback);
  });
});
