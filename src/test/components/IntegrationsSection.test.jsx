import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import IntegrationsSection from "@/features/dashboard/components/metrics/IntegrationsSection";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/api/api", () => ({ api: { get } }));
vi.mock("@/hooks/geocodeAddress", () => ({ checkGeoapifyKey: async () => ({ status: "ok", detail: "Funciona." }) }));

const USAGE = {
  configured: true, month: "2026-12", used: 2500, free_limit: 10000, percentage: 25, usd_per_thousand: 5, extra_cost_usd: 0, extra_cost_ars: 0,
  dollar: { official: 1655, card: 2151.5, with_taxes: 2499.05, updated_at: "2026-12-28T21:55:00.000Z" }, ars_per_thousand: 12495,
};
const HEALTH = {
  checked_at: "2026-12-29T18:00:00.000Z",
  services: [
    { key: "mercado_pago", name: "Mercado Pago", purpose: "Cobros", status: "warning", detail: "Está en modo de prueba." },
    { key: "openrouter", name: "OpenRouter", purpose: "IA", status: "error", detail: "El servicio la rechazó." },
  ],
};
const show = (usage = {}) => {
  get.mockImplementation(async (url) => ({ data: url.includes("google-usage") ? { ...USAGE, ...usage } : HEALTH }));
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><IntegrationsSection /></QueryClientProvider>);
};

beforeEach(() => { get.mockReset(); });
afterEach(cleanup);

describe("Servicios externos (admin)", () => {
  it("muestra la barra de consumo y el precio en dólares y en pesos con impuestos", async () => {
    show();
    expect(await screen.findByRole("progressbar")).toHaveAttribute("aria-valuenow", "25");
    expect(screen.getByText(/2\.500 de 10\.000 gratis/)).toBeInTheDocument();
    expect(screen.getByText("US$ 5")).toBeInTheDocument();
    expect(screen.getByText("$12.495")).toBeInTheDocument();
    expect(screen.queryByText(/Pasaste el cupo/)).toBeNull();
  });

  it("al pasar el cupo la barra no se desborda y avisa cuánto va costando", async () => {
    show({ used: 12000, percentage: 120, extra_cost_usd: 10, extra_cost_ars: 24991 });
    expect(await screen.findByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText(/US\$ 10 \(unos \$24\.991\)/)).toBeInTheDocument();
  });

  it("sin cotización muestra solo el precio en dólares", async () => {
    show({ dollar: null, ars_per_thousand: null });
    expect(await screen.findByText(/no pudimos obtener la cotización/)).toBeInTheDocument();
  });

  it("lista el estado de cada clave, suma Geoapify y permite revisar de nuevo", async () => {
    show();
    expect(await screen.findByText("Con problemas")).toBeInTheDocument();
    expect(screen.getByText("Revisar")).toBeInTheDocument();
    expect(screen.getByText("Geoapify")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Revisar ahora" }));
    await waitFor(() => expect(get).toHaveBeenCalledWith("/admin/integrations/health", { params: { fresh: 1 } }));
  });
});
