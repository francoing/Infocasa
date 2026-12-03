import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SellersTab from "@/features/dashboard/components/SellersTab";

const { get, post, patch, del } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() }));

vi.mock("@/api/api", () => ({ api: { get, post, patch, delete: del } }));

const wrap = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SellersTab />
    </QueryClientProvider>
  );

describe("SellersTab (Añadir vendedor)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    get.mockResolvedValue({
      data: [
        { id: 1, name: "Lucía", phone_area: "381", phone_number: "5123456", is_active: true, leads_count: 2, is_next: true },
        { id: 2, name: "Pedro", phone_area: "381", phone_number: "5999999", is_active: false, leads_count: 0, is_next: false },
      ],
    });
  });

  it("lista los vendedores con su turno y consultas", async () => {
    wrap();
    expect(await screen.findByText("Lucía")).toBeTruthy();
    expect(screen.getByText("Recibe la próxima consulta")).toBeTruthy();
    expect(screen.getByText(/2 consultas asignadas/)).toBeTruthy();
    expect(screen.getByText("Pausado")).toBeTruthy();
  });

  it("añade un vendedor con el celular normalizado", async () => {
    post.mockResolvedValue({ data: { id: 3 } });
    wrap();
    await screen.findByText("Lucía");
    fireEvent.change(screen.getByLabelText("Nombre del vendedor"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Código de área"), { target: { value: "0381" } });
    fireEvent.change(screen.getByLabelText("Número de WhatsApp"), { target: { value: "15-412-3456" } });
    fireEvent.click(screen.getByRole("button", { name: /Añadir$/i }));
    await waitFor(() => expect(post).toHaveBeenCalledWith("/me/sellers", { name: "Ana", phone_area: "381", phone_number: "4123456" }));
  });

  it("no envía si el celular no suma 10 dígitos", async () => {
    wrap();
    await screen.findByText("Lucía");
    fireEvent.change(screen.getByLabelText("Nombre del vendedor"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Código de área"), { target: { value: "381" } });
    fireEvent.change(screen.getByLabelText("Número de WhatsApp"), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: /Añadir$/i }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/10 dígitos/);
    expect(post).not.toHaveBeenCalled();
  });

  it("pausa y reactiva", async () => {
    patch.mockResolvedValue({ data: {} });
    wrap();
    await screen.findByText("Lucía");
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    await waitFor(() => expect(patch).toHaveBeenCalledWith("/me/sellers/1", { is_active: false }));
  });
});
