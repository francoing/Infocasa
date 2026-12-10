import React from "react";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AgencyLogosCarousel from "@/features/home/components/AgencyLogosCarousel";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/api/api", () => ({ api: { get } }));

const wrap = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AgencyLogosCarousel />
    </QueryClientProvider>
  );

const agencies = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Inmo ${i + 1}`, logo_url: `https://x.test/${i + 1}.png` }));

describe("AgencyLogosCarousel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("con pocas inmobiliarias muestra los logos fijos", async () => {
    get.mockResolvedValue({ data: agencies(3) });
    wrap();
    expect(await screen.findByRole("img", { name: "Inmo 1" })).toBeTruthy();
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(get).toHaveBeenCalledWith("/agencies/showcase");
  });

  it("con varias duplica la fila para el desplazamiento, sin repetir para lectores", async () => {
    get.mockResolvedValue({ data: agencies(6) });
    const { container } = wrap();
    await screen.findByRole("img", { name: "Inmo 6" });
    expect(container.querySelectorAll("img")).toHaveLength(12);
    expect(screen.getAllByRole("img")).toHaveLength(6);
  });

  it("sin logos no muestra nada", async () => {
    get.mockResolvedValue({ data: [] });
    const { container } = wrap();
    await new Promise((r) => setTimeout(r, 0));
    expect(container.textContent).toBe("");
  });
});
