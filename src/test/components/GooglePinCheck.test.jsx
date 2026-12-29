import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import GooglePinCheck from "@/features/property/components/form/GooglePinCheck";
import LocationSection from "@/features/property/components/form/LocationSection";

vi.mock("@/features/property/components/MapLocationSelector", () => ({ default: () => null }));

const PLACE = { province: "Tucumán", department: "Capital", city: "San Miguel de Tucumán", address: "San Martín 500", latitude: -26.83, longitude: -65.2 };
const show = (ui) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
const answer = (body, status = 200) => vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));
const compare = () => fireEvent.click(screen.getByRole("button", { name: "Comparar con Google Maps" }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Comparar el pin con Google Maps", () => {
  it("manda la dirección completa y muestra a qué distancia está", async () => {
    answer({ data: { status: "far", distance_m: 1340 } });
    show(<GooglePinCheck {...PLACE} />);
    compare();
    expect(await screen.findByRole("status")).toHaveTextContent("a 1,3 km del pin");
    const [url, options] = fetch.mock.calls[0];
    expect(String(url)).toContain("/properties/location-check");
    expect(JSON.parse(options.body)).toEqual(PLACE);
  });

  it.each([["match", 40, /mismo lugar/], ["not_found", null, /no encontró/]])("explica el resultado %s", async (status, distance_m, text) => {
    answer({ data: { status, distance_m } });
    show(<GooglePinCheck {...PLACE} />);
    compare();
    expect(await screen.findByRole("status")).toHaveTextContent(text);
  });

  it("si Google no responde lo avisa y queda el enlace para mirarlo a mano", async () => {
    answer({ message: "No pudimos consultar" }, 503);
    show(<GooglePinCheck {...PLACE} />);
    compare();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    const { searchParams } = new URL(screen.getByRole("link", { name: /Ver la dirección/ }).href);
    expect(searchParams.get("query")).toBe("San Martín 500, San Miguel de Tucumán, Tucumán, Argentina");
  });

  it("un aviso marcado muestra la distancia y deja confirmar el pin sin moverlo", () => {
    const onConfirmPin = vi.fn();
    show(<LocationSection formData={{ ...PLACE, location_touched: false, location_review_m: 900 }} handleChange={vi.fn()}
      selectedProvince="Tucumán" selectedDepartment="Capital" provinces={["Tucumán"]} departments={["Capital"]} filteredLocations={[]} onConfirmPin={onConfirmPin} />);
    expect(screen.getByRole("note")).toHaveTextContent("a 900 m");
    fireEvent.click(screen.getByRole("button", { name: "El pin está bien" }));
    expect(onConfirmPin).toHaveBeenCalled();
  });
});
