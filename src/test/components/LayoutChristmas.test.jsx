import React from "react";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Layout from "@/common/components/Layout";
import Logo from "@/common/components/Logo";
import ChristmasSoundToggle from "@/common/components/ChristmasSoundToggle";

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
    expect(screen.getByRole("button", { name: /sonidos navideños/i })).toBeInTheDocument();
  });

  it("Logo: con el tema activo usa el logo navideño sin filtro blanco", () => {
    render(<Logo white xmasClassName="h-14" />);
    const img = screen.getByTestId("logo-navidad");
    expect(img).toHaveAttribute("src", "/img/navidad/logo-navidad.png");
    expect(img).toHaveClass("h-14");
    expect(img.style.filter).toBe("");
  });

  it("ChristmasSoundToggle: silencia y recuerda la elección", () => {
    render(<ChristmasSoundToggle />);
    const btn = screen.getByRole("button", { name: /silenciar sonidos navideños/i });
    expect(btn).toHaveAttribute("aria-pressed", "true");
    act(() => btn.click());
    expect(localStorage.getItem("infocasa_xmas_sound")).toBe("off");
  });
});
