import React from "react";
import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Layout from "@/common/components/Layout";
import Logo from "@/common/components/Logo";

const navigate = vi.fn();
let mockUser = null;
vi.mock("react-router-dom", async (orig) => ({ ...(await orig()), useNavigate: () => navigate }));
// El tema está apagado desde la 3.2: acá se prueba prendido, para cuando se vuelva a usar.
vi.mock("@/lib/seasonalTheme", () => ({ isChristmasThemeActive: () => true }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: mockUser, logout: vi.fn() }) }));
vi.mock("@/common/components/UserMenu", () => ({ default: () => <span>menu usuario</span> }));
vi.mock("@/common/components/NotificationBell", () => ({ default: () => <span>campana</span> }));
vi.mock("@/common/components/WhatsAppButton", () => ({ default: () => null }));
vi.mock("@/common/components/EmailVerificationBanner", () => ({ default: () => null }));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Layout>
        <p>contenido</p>
      </Layout>
    </MemoryRouter>
  );

describe("Header navideño (SiteHeader)", () => {
  beforeEach(() => {
    localStorage.clear();
    mockUser = null;
    navigate.mockClear();
  });

  it("renderiza header con la imagen navideña, menú mobile y footer sin romper (marketplace)", () => {
    renderAt("/search");
    expect(screen.getByText("contenido")).toBeInTheDocument();
    expect(screen.getByTestId("xmas-header-bg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("site-header")).toHaveClass("xmas-header");
    expect(screen.getByTestId("snowfall")).toBeInTheDocument();
  });

  it("el logo es el común, blanco, y lleva al inicio", () => {
    renderAt("/search");
    const link = within(screen.getByRole("banner")).getByRole("link", { name: /ir al inicio/i });
    expect(link).toHaveAttribute("href", "/");
    const logo = link.querySelector("img");
    expect(logo).toHaveAttribute("src", "/img/imagotipo-horizontal-recortado.png");
    expect(logo).toHaveClass("xmas-logo-shadow");
  });

  it("flecha para volver a la página anterior (no aparece en el inicio)", () => {
    renderAt("/search");
    act(() => screen.getByRole("button", { name: /volver a la página anterior/i }).click());
    expect(navigate).toHaveBeenCalled();
  });

  it("sin flecha en el inicio", () => {
    renderAt("/");
    expect(screen.queryByRole("button", { name: /volver a la página anterior/i })).toBeNull();
  });

  it("tuerca: abre opciones, apaga la nieve y se recuerda; sin sonidos", () => {
    renderAt("/search");
    act(() => screen.getByRole("button", { name: "Opciones" }).click());
    expect(screen.getByRole("switch", { name: /modo nocturno/i })).toBeInTheDocument();
    const snow = screen.getByRole("switch", { name: /nieve/i });
    expect(snow).toHaveAttribute("aria-checked", "true");
    act(() => snow.click());
    expect(screen.queryByTestId("snowfall")).toBeNull();
    expect(localStorage.getItem("infocasa_xmas_snow")).toBe("off");
    expect(screen.queryByRole("button", { name: /sonidos/i })).toBeNull();
  });

  it("tuerca: 'Cambiar fondo' pasa al siguiente fondo del inicio", async () => {
    const { setSceneIndex } = await import("@/lib/heroScenes");
    act(() => setSceneIndex(0));
    renderAt("/search");
    act(() => screen.getByRole("button", { name: "Opciones" }).click());
    expect(screen.getByText("Día")).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: /cambiar fondo/i }).click());
    expect(screen.getByText("Tarde")).toBeInTheDocument();
  });

  it("botón flotante sin marco para silenciar la música; se recuerda", () => {
    renderAt("/search");
    const btn = screen.getByTestId("music-toggle");
    expect(btn).toHaveAttribute("aria-pressed", "true");
    act(() => btn.click());
    expect(localStorage.getItem("infocasa_xmas_music")).toBe("off");
    expect(screen.getByRole("button", { name: /activar música navideña/i })).toBeInTheDocument();
  });

  it("con sesión (dueño), la tuerca está junto a la campana", () => {
    mockUser = { role: "owner" };
    renderAt("/dashboard");
    expect(screen.getByText("campana")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Opciones" })).toBeInTheDocument();
  });

  it("Logo tight + white: versión recortada y blanca", () => {
    render(<Logo tight white className="h-9" />);
    const img = screen.getByTestId("site-logo");
    expect(img).toHaveAttribute("src", "/img/imagotipo-horizontal-recortado.png");
    expect(img.style.filter).toContain("invert(1)");
  });
});
