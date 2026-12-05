import React from "react";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Layout from "@/common/components/Layout";
import Logo from "@/common/components/Logo";
import ChristmasControls from "@/common/components/ChristmasControls";

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null, logout: vi.fn() }) }));
vi.mock("@/common/components/UserMenu", () => ({ default: () => null }));
vi.mock("@/common/components/NotificationBell", () => ({ default: () => null }));
vi.mock("@/common/components/WhatsAppButton", () => ({ default: () => null }));
vi.mock("@/common/components/EmailVerificationBanner", () => ({ default: () => null }));

describe("Layout con tema navideño", () => {
  beforeEach(() => localStorage.clear());

  it("renderiza header, menú mobile y footer sin romper (marketplace)", () => {
    render(
      <MemoryRouter initialEntries={["/search"]}>
        <Layout>
          <p>contenido</p>
        </Layout>
      </MemoryRouter>
    );
    expect(screen.getByText("contenido")).toBeInTheDocument();
    expect(screen.getAllByTestId("logo-navidad").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: /sonidos navideños/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: /desactivar la nieve/i }).length).toBeGreaterThan(0);
    expect(screen.getByTestId("snowfall")).toBeInTheDocument();
  });

  it("Logo: con el tema activo usa el logo navideño sin filtro blanco", () => {
    render(<Logo white xmasClassName="h-14" />);
    const img = screen.getByTestId("logo-navidad");
    expect(img).toHaveAttribute("src", "/img/navidad/logo-navidad.png");
    expect(img).toHaveClass("h-14");
    expect(img.style.filter).toBe("");
  });

  it("ChristmasControls: apagar la nieve la saca de la página y se recuerda", () => {
    render(
      <MemoryRouter>
        <Layout>
          <p>x</p>
        </Layout>
      </MemoryRouter>
    );
    expect(screen.getByTestId("snowfall")).toBeInTheDocument();
    act(() => screen.getAllByRole("button", { name: /desactivar la nieve/i })[0].click());
    expect(screen.queryByTestId("snowfall")).toBeNull();
    expect(localStorage.getItem("infocasa_xmas_snow")).toBe("off");
    expect(screen.getAllByRole("button", { name: /activar la nieve/i })[0]).toHaveAttribute("aria-pressed", "false");
  });

  it("ChristmasControls (menú): silencia las campanitas con texto visible", () => {
    render(<ChristmasControls variant="menu" />);
    expect(screen.getByText("Nieve: sí")).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: /silenciar sonidos navideños/i }).click());
    expect(localStorage.getItem("infocasa_xmas_sound")).toBe("off");
    expect(screen.getByText("Sonidos: no")).toBeInTheDocument();
  });
});
