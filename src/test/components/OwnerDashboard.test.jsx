import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import OwnerStatsPanel from "@/features/dashboard/components/OwnerStatsPanel";
import DuplicatesModal from "@/features/dashboard/components/DuplicatesModal";
import SellerHeaderActions from "@/features/dashboard/components/SellerHeaderActions";

const { get, del, patch } = vi.hoisted(() => ({ get: vi.fn(), del: vi.fn(), patch: vi.fn() }));

vi.mock("@/api/api", () => ({ api: { get, delete: del, patch } }));

const wrap = (ui) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );

const stats = (days = 30) => ({
  data: {
    days,
    totals: {
      views: { current: 40, previous: 28, change: 12 },
      contacts: { current: 6, previous: 9, change: -3 },
      favorites: { current: 2, previous: 2, change: 0 },
    },
    contacts_by_channel: { form: 2, whatsapp: 4, phone: 0 },
    properties: { published: 5, paused: 0, draft: 1, pending_approval: 0, archived: 0, total: 6 },
    top_properties: [{ id: 9, title: "Casa en Yerba Buena", status: "published", image_url: null, views: 30, contacts: 4 }],
    published_without_views: 2,
    daily_views: [{ date: "2026-12-09", views: 10 }, { date: "2026-12-10", views: 30 }],
  },
});

const duplicates = {
  groups: [
    {
      reasons: ["price_area"],
      properties: [
        { id: 1, title: "Terreno 600 m²", status: "published", operation: "sale", price_amount: 50000, price_currency: "USD", area_total: 600, address: "Ruta 9 km 1", city: "Tafí Viejo" },
        { id: 2, title: "Lote en Tafí Viejo", status: "draft", operation: "sale", price_amount: 50000, price_currency: "USD", area_total: 600, address: "Av. Alem 100", city: "Tafí Viejo" },
      ],
    },
  ],
  total_groups: 1,
  total_properties: 2,
};

describe("Tablero del anunciante (v2.1)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("muestra estadísticas en lenguaje simple y cambia de período", async () => {
    get.mockImplementation((_url, { params }) => Promise.resolve(stats(params.days)));
    wrap(<OwnerStatsPanel />);
    expect(await screen.findByText("40")).toBeTruthy();
    expect(screen.getByText("12 más que los 30 días anteriores")).toBeTruthy();
    expect(screen.getByText("3 menos que los 30 días anteriores")).toBeTruthy();
    expect(screen.getByText("2 por formulario · 4 por WhatsApp")).toBeTruthy();
    expect(screen.getByText(/2 propiedades publicadas no tuvieron visitas/)).toBeTruthy();
    expect(screen.getByText("Casa en Yerba Buena")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Últimos 7 días" }));
    await waitFor(() => expect(get).toHaveBeenCalledWith("/me/stats", { params: { days: 7 } }));
    expect(await screen.findByText("12 más que los 7 días anteriores")).toBeTruthy();
  });

  it("el botón Detectar duplicadas avisa al panel", () => {
    const onDetect = vi.fn();
    wrap(<SellerHeaderActions canPublish={false} noPropsLeft={false} onImportCsv={vi.fn()} onDetectDuplicates={onDetect} />);
    fireEvent.click(screen.getByRole("button", { name: /Detectar duplicadas/ }));
    expect(onDetect).toHaveBeenCalled();
  });

  it("lista los grupos repetidos y permite eliminar una", async () => {
    get.mockResolvedValue(duplicates);
    del.mockResolvedValue(null);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    wrap(<DuplicatesModal open onClose={vi.fn()} userId={1} />);

    expect(await screen.findByText(/Encontramos 1 grupo/)).toBeTruthy();
    expect(screen.getByText("Mismo precio y superficie")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /Pausar/ })).toHaveLength(1); // solo la publicada

    fireEvent.click(screen.getAllByRole("button", { name: /Eliminar/ })[1]);
    await waitFor(() => expect(del).toHaveBeenCalledWith("/properties/2"));
    expect(await screen.findByText(/No encontramos propiedades repetidas/)).toBeTruthy();
  });

  it("'No son duplicadas' oculta el grupo y lo recuerda", async () => {
    get.mockResolvedValue(duplicates);
    wrap(<DuplicatesModal open onClose={vi.fn()} userId={1} />);
    fireEvent.click(await screen.findByRole("button", { name: "No son duplicadas" }));
    expect(screen.getByText(/No encontramos propiedades repetidas/)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem("infocasa:duplicadas-descartadas:1"))).toEqual(["1-2"]);
  });
});
