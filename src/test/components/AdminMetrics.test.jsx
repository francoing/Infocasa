import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminMetricsTab from "@/features/dashboard/components/metrics/AdminMetricsTab";
import AdminPropertiesTab from "@/features/dashboard/components/AdminPropertiesTab";
import HourHeatmap from "@/features/dashboard/components/metrics/HourHeatmap";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/api/api", () => ({ api: { get, post: vi.fn(() => Promise.resolve({})) } }));

const FILTERS = {
  data: {
    property_types: [{ id: 1, name: "Casa" }],
    zones: [],
    provinces: ["Tucumán"],
    agencies: [{ id: 4, name: "Inmo Norte" }],
    publishers: [],
    operations: ["sale", "rent"],
    statuses: ["published"],
    devices: ["mobile", "desktop"],
    sources: ["direct", "google"],
  },
};

const TRAFFIC = {
  data: {
    range: { from: "2026-11-03", to: "2026-12-02", days: 30 },
    totals: { visits: 120, visitors: 80, sessions: 90, pages_per_session: 1.33 },
    previous_totals: { visits: 100, visitors: 80, sessions: 85, pages_per_session: 1.2 },
    daily: [{ date: "2026-12-01", visits: 70, visitors: 40 }, { date: "2026-12-02", visits: 50, visitors: 40 }],
    heatmap: [{ weekday: 2, hour: 21, visits: 30 }],
    devices: [{ key: "mobile", visits: 90, visitors: 60 }, { key: "desktop", visits: 30, visitors: 20 }],
    browsers: [], os: [], sources: [{ key: "google", visits: 60, visitors: 40 }], cities: [], top_pages: [],
  },
};

const SUMMARY = {
  data: {
    range: TRAFFIC.data.range,
    totals: { properties: 2, views: 200, leads: 5, contacts: 9, conversion: 4.5, lead_conversion: 2.5 },
    contacts_by_channel: [{ key: "form", count: 5 }, { key: "whatsapp", count: 3 }, { key: "phone", count: 1 }],
    leads_by_status: [{ key: "pending", count: 5 }],
    by_property_type: [{ key: "Casa", views: 200, leads: 5, contacts: 9, conversion: 4.5 }],
    by_operation: [{ key: "sale", views: 200, leads: 5, contacts: 9, conversion: 4.5 }],
    daily: [{ date: "2026-12-02", views: 200, leads: 5, contacts: 9 }],
  },
};

const RANKING = {
  data: [{ id: 7, title: "Casa en Yerba Buena", operation: "sale", property_type: "Casa", city: "Yerba Buena", agency: "Inmo Norte", views: 200, leads: 5, whatsapp: 3, phone: 1, contacts: 9, conversion: 4.5 }],
  meta: { current_page: 1, last_page: 1, total: 1, per_page: 20, from: 1, to: 1 },
};

function route(url, opts) {
  if (url === "/admin/metrics/filters") return Promise.resolve(FILTERS);
  if (url === "/admin/metrics/traffic") return Promise.resolve(TRAFFIC);
  if (url === "/admin/metrics/properties/summary") return Promise.resolve(SUMMARY);
  if (url === "/admin/metrics/properties") return Promise.resolve(RANKING);
  if (url === "/admin/properties") return Promise.resolve({ data: [{ id: 3, title: "Depto centro", status: "published", price: { amount: 1000, currency: "USD" } }], meta: { current_page: 1, last_page: 1, total: 1, per_page: 20, from: 1, to: 1 }, opts });
  return Promise.reject(new Error(`sin mock: ${url}`));
}

const wrap = (ui) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );

beforeEach(() => {
  vi.clearAllMocks();
  get.mockImplementation(route);
});

describe("AdminMetricsTab", () => {
  it("muestra el tráfico con totales, variación y dispositivos", async () => {
    wrap(<AdminMetricsTab />);
    expect(await screen.findByText("Visitantes únicos")).toBeInTheDocument();
    expect(screen.getAllByText("120").length).toBeGreaterThan(0);
    expect(screen.getByText("+20%")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument(); // desde el celular
    expect(screen.getByText("Pico: Mar a las 21:00 h")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/admin/metrics/traffic", expect.objectContaining({ params: expect.objectContaining({ from: expect.any(String), to: expect.any(String) }) }));
  });

  it("filtra el tráfico por dispositivo", async () => {
    wrap(<AdminMetricsTab />);
    fireEvent.change(await screen.findByLabelText("Dispositivo"), { target: { value: "mobile" } });
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith("/admin/metrics/traffic", { params: expect.objectContaining({ device: "mobile" }) })
    );
  });

  it("en Propiedades muestra el ranking y aplica filtros", async () => {
    wrap(<AdminMetricsTab />);
    fireEvent.click(await screen.findByRole("tab", { name: /Propiedades y contactos/ }));
    expect(await screen.findByText("Casa en Yerba Buena")).toBeInTheDocument();
    expect(screen.getByText("Contactos por canal")).toBeInTheDocument();

    await screen.findByRole("option", { name: "Inmo Norte" });
    fireEvent.change(screen.getAllByRole("combobox").find((el) => [...el.options].some((o) => o.text === "Inmo Norte")), { target: { value: "4" } });
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith("/admin/metrics/properties", { params: expect.objectContaining({ agency_id: "4", sort: "views" }) })
    );
  });
});

describe("AdminPropertiesTab", () => {
  it("lista con filtros del backend y permite eliminar", async () => {
    const onDelete = vi.fn();
    wrap(<AdminPropertiesTab onDeleteProperty={onDelete} />);
    expect(await screen.findByText("Depto centro")).toBeInTheDocument();
    await screen.findByRole("option", { name: "Venta" });
    fireEvent.change(screen.getAllByRole("combobox").find((el) => [...el.options].some((o) => o.text === "Venta")), { target: { value: "sale" } });
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith("/admin/properties", { params: expect.objectContaining({ operation: "sale", page: 1 }) })
    );
    fireEvent.click(screen.getByText("Eliminar"));
    expect(onDelete).toHaveBeenCalledWith(3);
  });
});

describe("HourHeatmap", () => {
  it("sin visitas lo dice", () => {
    render(<HourHeatmap cells={[]} />);
    expect(screen.getByText("Sin visitas en este período")).toBeInTheDocument();
  });
});
