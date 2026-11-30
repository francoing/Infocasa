import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import PropertiesTab from "@/features/dashboard/components/PropertiesTab";
import CsvImportResult from "@/features/dashboard/components/CsvImportResult";
import PublishDraftsDialog from "@/features/dashboard/components/PublishDraftsDialog";
import CsvImportModal from "@/features/dashboard/components/CsvImportModal";

const { post, get } = vi.hoisted(() => ({ post: vi.fn(), get: vi.fn() }));

vi.mock("@/api/api", () => ({
  API_BASE_URL: "http://api.test/api/v1",
  api: { post, get },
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

  describe("pregunta al terminar la importación", () => {
    const done = {
      id: 7,
      status: "done",
      total_rows: 3,
      processed_rows: 3,
      counts: { created: 2, invalid: 1 },
      rows: [{ line: 3, external_id: "A3", result: "invalid", messages: ["El campo operación seleccionado es inválido."] }],
      created_property_ids: [10, 11],
    };
    const question = "¿Querés publicar todas las propiedades importadas ahora?";

    it("pregunta junto al resumen (los errores siguen visibles)", () => {
      wrap(<CsvImportResult importData={done} onNewImport={vi.fn()} />);
      expect(screen.getByRole("heading", { name: question })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Publicar todas (2)" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Dejarlas en borrador" })).toBeInTheDocument();
      expect(screen.getByText(/podés revisarlas y publicarlas una por una/i)).toBeInTheDocument();
      expect(screen.getByText("El campo operación seleccionado es inválido.")).toBeInTheDocument();
    });

    it("'Publicar todas (N)' publica los ids creados y muestra el resultado con motivos", async () => {
      post.mockResolvedValue({
        published: 1,
        pending_approval: 1,
        skipped: 0,
        results: [
          { id: 10, status: "published", reason: null },
          { id: 11, status: "pending_approval", reason: "Alquiler temporario: queda en revisión." },
        ],
      });
      wrap(<CsvImportResult importData={done} onNewImport={vi.fn()} />);

      fireEvent.click(screen.getByRole("button", { name: "Publicar todas (2)" }));

      expect(await screen.findByText("1 publicada · 1 en revisión")).toBeInTheDocument();
      expect(screen.getByText(/Alquiler temporario: queda en revisión/)).toBeInTheDocument();
      expect(post).toHaveBeenCalledWith("/properties/bulk-publish", { ids: [10, 11] });
      expect(screen.queryByRole("heading", { name: question })).toBeNull();
    });

    it("'Dejarlas en borrador' no publica y explica dónde publicarlas", () => {
      wrap(<CsvImportResult importData={done} onNewImport={vi.fn()} />);

      fireEvent.click(screen.getByRole("button", { name: "Dejarlas en borrador" }));

      expect(post).not.toHaveBeenCalled();
      expect(screen.getByText("Quedaron como borrador.")).toBeInTheDocument();
      expect(screen.getByText(/desde Mis propiedades/)).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /publicar todas/i })).toBeNull();
    });

    it("cerrar el modal con la X sin elegir las deja en borrador", () => {
      get.mockResolvedValue({ data: done });
      const onClose = vi.fn();
      wrap(<CsvImportModal open onClose={onClose} importId={7} onImportStarted={vi.fn()} />);

      return screen.findByRole("heading", { name: question }).then(() => {
        expect(screen.getByText(/si cerrás esta ventana sin elegir, quedan como borrador/i)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
        expect(onClose).toHaveBeenCalled();
        expect(post).not.toHaveBeenCalled();
      });
    });

    it("si no se creó ninguna propiedad no pregunta", () => {
      const none = { ...done, counts: { invalid: 1 }, created_property_ids: [] };
      wrap(<CsvImportResult importData={none} onNewImport={vi.fn()} />);
      expect(screen.queryByRole("heading", { name: question })).toBeNull();
      expect(screen.queryByRole("button", { name: /publicar todas/i })).toBeNull();
    });
  });
});
