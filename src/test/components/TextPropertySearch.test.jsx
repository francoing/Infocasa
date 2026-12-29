import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TextPropertySearch from "@/features/search/components/TextPropertySearch";
import { applyTextFilters } from "@/features/search/textSearch.helpers";
import { readFilters, searchToExploreUrl } from "@/features/search/search.helpers";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function showForm(onApply) {
  const client = new QueryClient();
  render(<QueryClientProvider client={client}>
    <TextPropertySearch propertyTypes={[{ id: 3, name: "Departamento" }]} areaActive onApply={onApply} />
  </QueryClientProvider>);
}

function setup(onApply) {
  showForm(onApply);
  fireEvent.change(screen.getByRole("textbox", { name: "Buscar con IA" }), { target: { value: "Departamento de dos dormitorios" } });
  fireEvent.click(screen.getByRole("button", { name: "Buscar propiedades" }));
}

describe("Búsqueda por texto", () => {
  it("muestra el lugar que se entendió cuando el dictado llegó mal escrito", async () => {
    const onApply = vi.fn();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      data: { filters: { city: "Yerba Buena" }, needs_clarification: false, corrected_text: "casa en Yerba Buena" },
    }))));
    showForm(onApply);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "casa en yerbabuena" } });
    fireEvent.click(screen.getByRole("button", { name: "Buscar propiedades" }));
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveValue("casa en Yerba Buena"));
    expect(onApply).toHaveBeenCalledWith({ location: "Yerba Buena" });
  });

  function mockMicrophone() {
    let session;
    vi.stubGlobal("isSecureContext", true);
    vi.stubGlobal("webkitSpeechRecognition", class {
      constructor() { session = this; }
      start() { this.onstart(); }
      stop() { this.onend(); }
      abort() { this.onend(); }
    });
    return () => session;
  }

  it.each(["botón", "fin natural"])("envía el dictado definitivo una sola vez al terminar por %s", async (end) => {
    const onApply = vi.fn();
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      data: { filters: { bedrooms_min: 2, bedrooms_max: 2, city: "San Miguel de Tucumán" }, needs_clarification: false },
    })));
    vi.stubGlobal("fetch", fetch);
    const session = mockMicrophone();
    showForm(onApply);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Busco" } });
    fireEvent.click(screen.getByRole("button", { name: "Dictar búsqueda" }));
    const mic = session();
    expect(mic.lang).toBe("es-AR");
    act(() => mic.onresult({ results: [[{ transcript: "tres" }]] }));
    act(() => mic.onresult({ results: ["dos dormitorios", "en San Miguel de Tucumán"].map(
      (transcript) => Object.assign([{ transcript }], { isFinal: true }),
    ) }));
    expect(fetch).not.toHaveBeenCalled();
    if (end === "botón") fireEvent.click(screen.getByRole("button", { name: "Terminar y buscar" }));
    else act(() => mic.onend());
    act(() => mic.onend());
    expect(input.value).toBe("Busco dos dormitorios en San Miguel de Tucumán");
    await waitFor(() => expect(onApply).toHaveBeenCalledWith({ bedroomsMin: "2", bedroomsMax: "2", location: "San Miguel de Tucumán" }));
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ text: input.value });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("conserva una condición provisional para revisión sin aplicar filtros incompletos", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const session = mockMicrophone();
    showForm(vi.fn());
    fireEvent.click(screen.getByRole("button", { name: "Dictar búsqueda" }));
    act(() => {
      session().onresult({ results: [
        Object.assign([{ transcript: "dos dormitorios" }], { isFinal: true }),
        Object.assign([{ transcript: "hasta cien mil" }], { isFinal: false }),
      ] });
      session().onend();
    });
    expect(screen.getByRole("textbox")).toHaveValue("dos dormitorios hasta cien mil");
    expect(screen.getByText(/dictado quedó incompleto/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("conserva el texto y habilita la escritura cuando se deniega el micrófono", () => {
    const session = mockMicrophone();
    showForm(vi.fn());
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "casa en alquiler" } });
    fireEvent.click(screen.getByRole("button", { name: "Dictar búsqueda" }));
    act(() => session().onerror({ error: "not-allowed" }));
    expect(screen.getByText(/Permití el acceso al micrófono/)).toBeInTheDocument();
    expect(input).toHaveValue("casa en alquiler");
    expect(input).not.toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Buscar propiedades" })).toBeEnabled();
  });
  it("aplica una consulta clara al enviarla y conserva el área del marketplace", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      data: { filters: { property_type_id: 3, bedrooms_min: 2, bedrooms_max: 2 }, needs_clarification: false },
    }))));
    const onApply = vi.fn();
    setup(onApply);
    await waitFor(() => expect(onApply).toHaveBeenCalledTimes(1));
    const [proposal] = onApply.mock.calls[0];
    const active = { areaToken: "qa-area", type: "Casa", bedroomsMin: "5", bedroomsMax: "7", currency: "USD" };
    const throughMap = readFilters(new URL(searchToExploreUrl(applyTextFilters(active, proposal)), "http://localhost").searchParams);
    expect(throughMap).toMatchObject({
      areaToken: "qa-area", type: "", propertyTypeId: "3", bedroomsMin: "2", bedroomsMax: "2", currency: "USD",
    });
  });

  it("abre el listado con el barrio interpretado aunque el servicio marque la consulta como parcial", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      data: { filters: { province: "Tucumán", city: "San Miguel de Tucumán", neighborhood: "Barrio Sur" }, needs_clarification: true },
    }))));
    const onApply = vi.fn();
    setup(onApply);
    await waitFor(() => expect(onApply).toHaveBeenCalledWith({
      province: "Tucumán", location: "San Miguel de Tucumán", neighborhood: "Barrio Sur", exactNeighborhood: true,
    }));
  });

  it("pide la ubicación concreta y no aplica filtros parciales si el barrio es ambiguo", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      data: {
        filters: { bedrooms_min: 2 },
        needs_clarification: true,
        clarification: "ambiguous_location",
      },
    }))));
    const onApply = vi.fn();
    setup(onApply);
    expect(await screen.findByText(/Indicá la ciudad y la provincia/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Aplicar filtros sugeridos" })).not.toBeInTheDocument();
    expect(onApply).not.toHaveBeenCalled();
  });

  it("pide detalles si el proveedor devuelve filtros vacíos", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      data: { filters: [], needs_clarification: false },
    }))));
    const onApply = vi.fn();
    setup(onApply);
    expect(await screen.findByText(/Agregá algún detalle/)).toBeInTheDocument();
    expect(onApply).not.toHaveBeenCalled();
  });

  it("permite volver a intentar cuando el servicio falla", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 503 })));
    const onApply = vi.fn();
    setup(onApply);
    expect(await screen.findByRole("alert")).toHaveTextContent("Podés volver a intentar o usar los filtros");
    expect(screen.getByRole("button", { name: "Buscar propiedades" })).toBeEnabled();
    expect(onApply).not.toHaveBeenCalled();
  });
});

