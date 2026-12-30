import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Selector de ubicación (publicar/editar), spec property/location_pin. Red simulada: no llama al geocoder real.
const leaflet = vi.hoisted(() => ({ click: null, markers: [], setView: null }));
vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }) => <div>{children}</div>,
  TileLayer: () => null,
  Marker: (props) => { leaflet.markers.push(props); return <i data-testid="pin">{props.position.join(",")}</i>; },
  useMap: () => ({ setView: leaflet.setView, getZoom: () => 14 }),
  useMapEvents: (handlers) => { leaflet.click = handlers.click; },
}));
vi.stubEnv("VITE_GEOAPIFY_API_KEY", "clave-de-prueba");
const { default: MapLocationSelector } = await import("@/features/property/components/MapLocationSelector");
const { geocodeStructured } = await import("@/hooks/geocodeAddress");

const CORRECT = { lat: -26.8299, lon: -65.2042 };
const feature = (properties) => ({ properties: { country_code: "ar", state: "Tucumán", city: "San Miguel de Tucumán", ...properties } });
const respond = (...features) => ({ ok: true, json: async () => ({ features }) });
const deferred = () => { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; };
const HOUSE = feature({ formatted: "San Martín 500, San Miguel de Tucumán", street: "San Martín", housenumber: "500", result_type: "building", ...CORRECT });
const STREET = feature({ formatted: "San Martín, San Miguel de Tucumán", street: "San Martín", result_type: "street", lat: -26.8262, lon: -65.221 });

let onChange;
beforeEach(() => { onChange = vi.fn(); leaflet.markers = []; leaflet.setView = vi.fn(); global.fetch = vi.fn(async () => respond()); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

const show = (props = {}) => render(<MapLocationSelector latitude={null} longitude={null} province="Tucumán" department="Capital" onChange={onChange} {...props} />);
const type = (text) => fireEvent.change(screen.getByPlaceholderText(/Buscá la dirección/), { target: { value: text } });
const sentUrl = async () => { await waitFor(() => expect(fetch).toHaveBeenCalled()); return new URL(fetch.mock.calls[0][0]); };
const pick = async (text) => fireEvent.click(await screen.findByText(text));
const last = () => onChange.mock.calls.at(-1)?.[0];

describe("buscador de direcciones del mapa", () => {
  it("elegir una sugerencia con altura pone el pin en ese punto", async () => {
    fetch.mockImplementation(async () => respond(HOUSE));
    show(); type("San Martín 500"); await pick(/San Martín 500, San/);
    await waitFor(() => expect(last()).toMatchObject({ latitude: CORRECT.lat, longitude: CORRECT.lon }));
  });

  it("busca con la ciudad, no con el nombre del departamento ('Capital')", async () => {
    show(); type("San Martín 500");
    expect((await sentUrl()).searchParams.get("text")).toContain("San Miguel de Tucumán");
  });

  it("limita o prioriza los resultados a la zona elegida, no a todo el país", async () => {
    show({ focusLat: -26.83, focusLng: -65.21 }); type("San Martín 500");
    const params = (await sentUrl()).searchParams;
    expect(params.get("bias") || params.get("filter").replace("countrycode:ar", "")).toBeTruthy();
  });

  it("si encontró la calle pero no la altura, avisa que el pin es aproximado", async () => {
    fetch.mockImplementation(async () => respond(STREET));
    const { container } = show(); type("San Martín 500"); await pick(/San Martín, San/);
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(container.textContent).toMatch(/aproximad|altura|verific|revis/i);
  });

  it("el ajuste de altura no reemplaza un punto exacto por el centro de la calle", async () => {
    fetch.mockImplementation(async (url) => respond(String(url).includes("/search") ? STREET : HOUSE));
    show(); type("San Martín 500"); await pick(/San Martín 500, San/);
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(last()).toMatchObject({ latitude: CORRECT.lat, longitude: CORRECT.lon });
  });

  it("el ajuste de altura descarta un resultado de otra ciudad", async () => {
    fetch.mockImplementation(async () => respond(feature({ city: "Salta", state: "Salta", street: "San Martín", housenumber: "500", result_type: "building", lat: -24.79, lon: -65.41 })));
    expect(await geocodeStructured("500", "San Martín", "San Miguel de Tucumán", "Tucumán")).toBeNull();
  });

  it("escribir la dirección y no elegir sugerencia avisa que falta marcar el punto", async () => {
    const { container } = show(); type("Dirección que no existe 9999");
    await sentUrl();
    await waitFor(() => expect(container.textContent).toMatch(/no encontramos|sin resultados|marc[áa]/i), { timeout: 600 });
  });
});

describe("pin manual", () => {
  it("el pin se puede arrastrar (la pantalla dice 'Arrastrá el pin')", () => {
    show({ latitude: CORRECT.lat, longitude: CORRECT.lon });
    expect(leaflet.markers.at(-1).draggable).toBe(true);
  });

  it("tocar dos veces deja el pin en el segundo punto aunque la red conteste tarde", async () => {
    const slow = deferred();
    fetch.mockImplementationOnce(() => slow.promise).mockImplementationOnce(async () => respond(HOUSE));
    show();
    await act(async () => { leaflet.click({ latlng: { lat: -26.80, lng: -65.20 } }); });
    await act(async () => { leaflet.click({ latlng: { lat: -26.85, lng: -65.25 } }); });
    await act(async () => { slow.resolve(respond(STREET)); });
    expect(last()).toMatchObject({ latitude: -26.85, longitude: -65.25 });
  });

  it("corregir a mano después de elegir una sugerencia no se pisa con la respuesta tardía", async () => {
    const slow = deferred();
    fetch.mockImplementation((url) => String(url).includes("/search") ? slow.promise : Promise.resolve(respond(HOUSE)));
    show(); type("San Martín 500"); await pick(/San Martín 500, San/);
    await act(async () => { leaflet.click({ latlng: { lat: -26.85, lng: -65.25 } }); });
    await act(async () => { slow.resolve(respond(HOUSE)); });
    expect(last()).toMatchObject({ latitude: -26.85, longitude: -65.25 });
  });

  it("arrastrar el pin lo deja donde se soltó", async () => {
    show({ latitude: CORRECT.lat, longitude: CORRECT.lon });
    await act(async () => { leaflet.markers.at(-1).eventHandlers.dragend({ target: { getLatLng: () => ({ lat: -26.81, lng: -65.21 }) } }); });
    expect(last()).toEqual({ latitude: -26.81, longitude: -65.21 });
  });
});

describe("la dirección escrita mueve el mapa", () => {
  it("si sigue con otro campo sin elegir sugerencia, el pin va a la dirección", async () => {
    fetch.mockImplementation(async () => respond(HOUSE));
    const onAddressChange = vi.fn();
    show({ onAddressChange });
    const input = screen.getByPlaceholderText(/Buscá la dirección/);
    fireEvent.focus(input); type("San Martín 500");
    await screen.findByText(/San Martín 500, San/);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(input);
    await waitFor(() => expect(last()).toMatchObject({ latitude: CORRECT.lat, longitude: CORRECT.lon }));
    expect(onAddressChange).toHaveBeenLastCalledWith("San Martín 500");
  });

  it("elegir una sugerencia completa la calle sin perder la altura escrita", async () => {
    fetch.mockImplementation(async () => respond(STREET));
    const onAddressChange = vi.fn();
    show({ onAddressChange }); type("San Martín 500"); await pick(/San Martín, San/);
    expect(onAddressChange).toHaveBeenLastCalledWith("San Martín 500");
  });
});
