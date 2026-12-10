import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import MobileTabBar from "@/common/components/MobileTabBar";
import MobileContactBar from "@/features/property/components/detail/MobileContactBar";
import { isTabBarHidden, mobileTabs } from "@/lib/mobileNav";
import { useAuthStore } from "@/store/useAuthStore";

vi.mock("@/hooks/useSiteTracking", () => ({ useContactTracking: () => vi.fn() }));

const router = { v7_startTransition: true, v7_relativeSplatPath: true };
const labels = (tabs) => tabs.map((t) => t.label);

afterEach(() => {
  useAuthStore.setState({ isAuthenticated: false, isPublisher: false, isAdmin: false, user: null });
  vi.restoreAllMocks();
});

describe("mobileNav — pestañas de la barra inferior", () => {
  it("visitante: Inicio, Buscar, Mapa, Publicar e Ingresar", () => {
    const tabs = mobileTabs({ isAuthenticated: false, isPublisher: false });
    expect(labels(tabs)).toEqual(["Inicio", "Buscar", "Mapa", "Publicar", "Ingresar"]);
    expect(tabs.find((t) => t.label === "Publicar").to).toBe("/publicar-gratis");
  });

  it("quien publica va directo a cargar una propiedad y a su panel", () => {
    const tabs = mobileTabs({ isAuthenticated: true, isPublisher: true });
    expect(labels(tabs)).toEqual(["Inicio", "Buscar", "Mapa", "Publicar", "Mi panel"]);
    expect(tabs[3].to).toBe("/dashboard/properties/create");
  });

  it("el interesado ve la Guía en lugar de Publicar", () => {
    expect(labels(mobileTabs({ isAuthenticated: true, isPublisher: false }))).toEqual(["Inicio", "Buscar", "Mapa", "Guía", "Mi panel"]);
  });

  it("se oculta en la ficha, en los formularios y en ingreso/registro", () => {
    for (const path of ["/property/12", "/dashboard/properties/create", "/dashboard/properties/edit/3", "/dashboard/guia/publicaciones/nueva", "/login", "/register"]) {
      expect(isTabBarHidden(path), path).toBe(true);
    }
    for (const path of ["/", "/search", "/explore", "/dashboard", "/guia"]) {
      expect(isTabBarHidden(path), path).toBe(false);
    }
  });
});

describe("MobileTabBar", () => {
  const renderAt = (path) =>
    render(
      <MemoryRouter initialEntries={[path]} future={router}>
        <MobileTabBar />
      </MemoryRouter>,
    );

  it("marca la pestaña de la página actual", () => {
    renderAt("/search");
    const nav = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(within(nav).getByRole("link", { name: "Buscar" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Inicio" })).not.toHaveAttribute("aria-current");
  });

  it("no aparece en la ficha de una propiedad", () => {
    renderAt("/property/5");
    expect(screen.queryByTestId("mobile-tab-bar")).toBeNull();
  });

  it("con sesión de quien publica muestra Mi panel", () => {
    useAuthStore.setState({ isAuthenticated: true, isPublisher: true, user: { role: "owner" } });
    renderAt("/");
    expect(screen.getByRole("link", { name: "Mi panel" })).toHaveAttribute("href", "/dashboard");
  });
});

describe("MobileContactBar (ficha en celular)", () => {
  const property = { price: 85000, priceCurrency: "USD", operation: "Venta" };
  const renderBar = (props = {}) =>
    render(
      <MemoryRouter future={router}>
        <div id="contactar"><input aria-label="Tu nombre" /></div>
        <MobileContactBar property={property} publisher={null} {...props} />
      </MemoryRouter>,
    );

  it("muestra el precio y lleva al formulario al tocar Consultar", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderBar();
    expect(screen.getByText("USD 85.000")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Consultar/ }));
    expect(scrollIntoView).toHaveBeenCalled();
    expect(screen.getByLabelText("Tu nombre")).toHaveFocus();
  });

  it("muestra Llamar solo si quien publica dejó teléfono", () => {
    const { unmount } = renderBar();
    expect(screen.queryByRole("link", { name: "Llamar a quien publica" })).toBeNull();
    unmount();
    renderBar({ publisher: { phoneArea: "381", phoneNumber: "555-1234" } });
    expect(screen.getByRole("link", { name: "Llamar a quien publica" })).toHaveAttribute("href", "tel:3815551234");
  });

  it("sin precio válido dice 'Precio a consultar'", () => {
    renderBar({ property: { price: null, priceCurrency: "ARS", operation: "Alquiler" } });
    expect(screen.getByText("Precio a consultar")).toBeInTheDocument();
  });
});
