import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import PropertiesTab from "@/features/dashboard/components/PropertiesTab";
import CsvImportResult from "@/features/dashboard/components/CsvImportResult";
import PublishDraftsDialog from "@/features/dashboard/components/PublishDraftsDialog";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock("@/api/api", () => ({
  API_BASE_URL: "http://api.test/api/v1",
  api: { post, get: vi.fn() },
}));

let queryClient;

const wrap = (ui) =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );

const prop = (id, status) => ({ id, title: `Casa ${id}`, status, price: 1000, location: "Yerba Buena", priceHistory: [] });

const rowProps = {
  expandedId: null,
  onToggleExpand: vi.fn(),
  onDelete: vi.fn(),
  onAssignInfocoins: vi.fn(),
  onFeature: vi.fn(),
  onToggleStatus: vi.fn(),
  reductionPercent: {},
  setReductionPercent: vi.fn(),
  reductionCustom: {},
  setReductionCustom: vi.fn(),
  reducingId: null,
  onReducePrice: vi.fn(),
};

const filters = { setLocalSearch: vi.fn(), setLocalOperation: vi.fn(), setLocalStatus: vi.fn(), onApply: vi.fn(), onClear: vi.fn() };

const okResponse = {
  published: 1,
  pending_approval: 0,
  skipped: 1,
  results: [
    { id: 1, status: "published", reason: null },
    { id: 3, status: "skipped", reason: "No es un borrador (estado actual: paused)." },
  ],
};

describe("Publicar borradores", () => {
  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    post.mockReset();
  });

  it("'Publicar' en la fila de un borrador abre la confirmación para esa propiedad", async () => {
    post.mockResolvedValue({ published: 1, pending_approval: 0, skipped: 0, results: [{ id: 1, status: "published", reason: null }] });
    wrap(<PropertiesTab properties={[prop(1, "draft"), prop(2, "published")]} filters={filters} rowProps={rowProps} />);

    // Solo el borrador tiene "Publicar" y casilla.
    expect(screen.getAllByRole("button", { name: /^publicar casa/i })).toHaveLength(1);
    expect(screen.queryByLabelText("Seleccionar Casa 2")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Publicar Casa 1" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("¿Publicar esta propiedad?")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Publicar" }));
    expect(await within(dialog).findByText("1 publicada")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/properties/bulk-publish", { ids: [1] });
  });

  it("selección de borradores → 'Publicar seleccionadas (N)' publica esos ids", async () => {
    post.mockResolvedValue({ published: 2, pending_approval: 0, skipped: 0, results: [] });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    wrap(<PropertiesTab properties={[prop(1, "draft"), prop(2, "draft"), prop(3, "draft"), prop(4, "paused")]} filters={filters} rowProps={rowProps} />);

    const bulk = screen.getByRole("button", { name: /publicar seleccionadas/i });
    expect(bulk).toBeDisabled();
    expect(screen.getByText("Seleccionar los 3 borradores")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Seleccionar Casa 1"));
    fireEvent.click(screen.getByLabelText("Seleccionar Casa 3"));
    expect(screen.getByText("2 de 3 borradores seleccionados")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Publicar seleccionadas (2)" }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("¿Publicar 2 propiedades?")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Publicar" }));

    expect(await within(dialog).findByText("2 publicadas")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/properties/bulk-publish", { ids: [1, 3] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["me_properties"] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["publication_quota"] });
  });

  it("'Seleccionar todos' marca todos los borradores", () => {
    wrap(<PropertiesTab properties={[prop(1, "draft"), prop(2, "draft")]} filters={filters} rowProps={rowProps} />);
    fireEvent.click(screen.getByLabelText(/seleccionar los 2 borradores/i));
    expect(screen.getByRole("button", { name: "Publicar seleccionadas (2)" })).toBeEnabled();
  });

  it("el resultado muestra omitidas con su motivo; error del backend se muestra", async () => {
    post.mockResolvedValueOnce(okResponse);
    const onClose = vi.fn();
    const { unmount } = wrap(<PublishDraftsDialog ids={[1, 3]} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));
    expect(await screen.findByText("1 publicada · 1 omitida")).toBeInTheDocument();
    expect(screen.getByText(/No es un borrador/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(onClose).toHaveBeenCalled();
    unmount();

    post.mockRejectedValueOnce(Object.assign(new Error("Necesitas una suscripción activa para publicar propiedades."), { status: 403 }));
    wrap(<PublishDraftsDialog ids={[1]} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Necesitas una suscripción activa");
  });

  it("Escape y la X cierran la confirmación; sin ids no se muestra", () => {
    const onClose = vi.fn();
    const { unmount } = wrap(<PublishDraftsDialog ids={[]} onClose={onClose} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();

    wrap(<PublishDraftsDialog ids={[5]} onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("al terminar la importación ofrece 'Publicar todas las importadas (N)'", async () => {
    post.mockResolvedValue({ published: 2, pending_approval: 0, skipped: 0, results: [] });
    const done = { id: 7, status: "done", total_rows: 3, processed_rows: 3, counts: { created: 2 }, rows: [], created_property_ids: [10, 11] };
    wrap(<CsvImportResult importData={done} onNewImport={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Publicar todas las importadas (2)" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("¿Publicar las 2 propiedades importadas?")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Publicar" }));

    expect(await within(dialog).findByText("2 publicadas")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/properties/bulk-publish", { ids: [10, 11] });
  });

  it("sin propiedades creadas no ofrece publicar", () => {
    const done = { id: 7, status: "done", total_rows: 1, processed_rows: 1, counts: { invalid: 1 }, rows: [], created_property_ids: [] };
    wrap(<CsvImportResult importData={done} onNewImport={vi.fn()} />);
    expect(screen.queryByRole("button", { name: /publicar todas/i })).toBeNull();
  });
});
