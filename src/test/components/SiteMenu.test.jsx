import React from "react";
import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SiteHeader from "@/common/components/SiteHeader";
import { isMenuItemActive, publishTarget, siteMenuSections } from "@/lib/siteMenu";

let mockAuth = { user: null };
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => mockAuth }));
vi.mock("@/common/components/UserMenu", () => ({ default: () => <span>menu usuario</span> }));
vi.mock("@/common/components/NotificationBell", () => ({ default: () => <span>campana</span> }));

const renderHeader = (path = "/search") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SiteHeader />
    </MemoryRouter>
  );

describe("Header simplificado + menú lateral", () => {
  beforeEach(() => {
    mockAuth = { user: null };
  });

  it("la barra solo deja logo, tuerca, iniciar sesión y publicar propiedad (sin links de navegación)", () => {
    renderHeader();
    const header = within(screen.getByTestId("site-header"));
    expect(header.getByRole("link", { name: /ir al inicio/i })).toBeInTheDocument();
    expect(header.getByRole("button", { name: "Opciones" })).toBeInTheDocument();
    expect(header.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login");
    expect(header.getByRole("link", { name: "Publicar propiedad" })).toHaveAttribute("href", "/register");
    for (const name of ["Marketplace", "Explorar mapa", "InfoCasa Guía", "Sobre nosotros", "Noticias", "Contacto"]) {
      expect(header.queryByRole("link", { name })).toBeNull();
    }
  });

  it("las tres rayitas abren el menú con todas las opciones y la X lo cierra", () => {
    renderHeader();
    const menu = screen.getByTestId("site-menu");
    expect(menu).toHaveAttribute("aria-hidden", "true");
    act(() => screen.getByRole("button", { name: "Abrir menú" }).click());
    expect(menu).toHaveAttribute("aria-hidden", "false");
    const nav = within(screen.getByRole("navigation", { name: "Menú del sitio" }));
    for (const name of ["Marketplace", "Explorar mapa", "InfoCasa Guía", "Sobre nosotros", "Noticias", "Contacto", "Busco propiedad", "Soy dueño directo", "Soy inmobiliaria"]) {
      expect(nav.getByRole("link", { name })).toBeInTheDocument();
    }
    expect(nav.getByRole("link", { name: "Marketplace" })).toHaveAttribute("aria-current", "page");
    act(() => screen.getByRole("button", { name: "Cerrar menú" }).click());
    expect(menu).toHaveAttribute("aria-hidden", "true");
  });

  it("Escape cierra el menú", () => {
    renderHeader();
    act(() => screen.getByRole("button", { name: "Abrir menú" }).click());
    act(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(screen.getByTestId("site-menu")).toHaveAttribute("aria-hidden", "true");
  });

  it("quien publica ve Publicar propiedad hacia el formulario y su cuenta en el menú", () => {
    mockAuth = { user: { role: "agent" }, isPublisher: true };
    renderHeader("/dashboard");
    expect(within(screen.getByTestId("site-header")).getByRole("link", { name: "Publicar propiedad" }))
      .toHaveAttribute("href", "/dashboard/properties/create");
    expect(screen.getByText("campana")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mi panel", hidden: true })).toHaveAttribute("href", "/dashboard");
  });
});

describe("siteMenu helpers", () => {
  it("publishTarget según quién navega", () => {
    expect(publishTarget({ isAuthenticated: false })).toBe("/register");
    expect(publishTarget({ isAuthenticated: true, isPublisher: true })).toBe("/dashboard/properties/create");
    expect(publishTarget({ isAuthenticated: true, isPublisher: false })).toBe("/publicar-gratis");
  });

  it("sin sesión no muestra 'Mi cuenta'; con sesión, sí", () => {
    expect(siteMenuSections().map((s) => s.title)).not.toContain("Mi cuenta");
    expect(siteMenuSections({ isAuthenticated: true })[0].title).toBe("Mi cuenta");
  });

  it("Inicio solo está activo en la portada", () => {
    const home = { to: "/", end: true };
    expect(isMenuItemActive("/", home)).toBe(true);
    expect(isMenuItemActive("/search", home)).toBe(false);
    expect(isMenuItemActive("/guia/buscar", { to: "/guia" })).toBe(true);
    expect(isMenuItemActive("/guiaX", { to: "/guia" })).toBe(false);
  });
});
