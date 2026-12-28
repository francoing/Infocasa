import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomeHero from "@/features/home/components/HomeHero";
import HomeCTA from "@/features/home/components/HomeCTA";
import HomeNews from "@/features/home/components/HomeNews";
import Layout from "@/common/components/Layout";
import { siteMenuSections } from "@/lib/siteMenu";
import { isChristmasThemeActive } from "@/lib/seasonalTheme";

let mockAuth = { user: null };
const search = {
  operation: "Comprar", setOperation: vi.fn(), propertyTypeId: "", setPropertyTypeId: vi.fn(),
  propertyTypeOptions: [{ id: 1, name: "Casa" }], catalog: [], catalogLoading: false, selectedPlace: null,
  setInputValue: vi.fn(), choosePlace: vi.fn(), handleSearch: vi.fn((e) => e.preventDefault()), handleMapExplore: vi.fn(),
  gate: { open: false },
};
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => mockAuth }));
vi.mock("@/hooks/useHomeSearch", () => ({ useHomeSearch: () => search }));
vi.mock("@/features/explore/components/TerritorySearch", () => ({ default: ({ label }) => <input aria-label={label} /> }));
vi.mock("@/features/search/components/TextPropertySearch", () => ({
  default: ({ onApply }) => <button type="button" onClick={() => onApply({ operation: "rent" })}>aplicar IA</button>,
}));
vi.mock("@/common/components/EmailVerificationBanner", () => ({ default: () => null }));
vi.mock("@/common/components/WhatsAppButton", () => ({ default: () => null }));

const Url = () => { const l = useLocation(); return <p data-testid="url">{l.pathname + l.search}</p>; };
const show = (ui) => render(<MemoryRouter>{ui}<Url /></MemoryRouter>);

describe("Home 3.2", () => {
  beforeEach(() => { mockAuth = { user: null }; vi.clearAllMocks(); });
  afterEach(() => vi.unstubAllEnvs());

  it("sin tema navideño: ni en la portada ni en el resto del sitio", () => {
    expect(isChristmasThemeActive()).toBe(false);
    show(<Layout><HomeHero /></Layout>);
    expect(screen.getByTestId("home-hero")).toBeInTheDocument();
    for (const id of ["christmas-hero", "xmas-header-bg", "snowfall", "music-toggle"]) expect(screen.queryByTestId(id)).toBeNull();
  });

  it("no abre ningún pop-up; los tres perfiles están a la vista", () => {
    show(<HomeHero />);
    expect(screen.queryByRole("dialog")).toBeNull();
    const nav = within(screen.getByRole("navigation", { name: "Accesos por perfil" }));
    expect(nav.getByRole("link", { name: /busco propiedad/i })).toHaveAttribute("href", "/interesados");
    expect(nav.getByRole("link", { name: /dueño directo/i })).toHaveAttribute("href", "/publicar-gratis");
    expect(nav.getByRole("link", { name: /inmobiliaria/i })).toHaveAttribute("href", "/plan-fundador");
  });

  it("el buscador elige operación y tipo, y sale al listado o al mapa", () => {
    show(<HomeHero />);
    expect(screen.getByRole("button", { name: "Comprar" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Alquilar" }));
    expect(search.setOperation).toHaveBeenCalledWith("Alquilar");
    fireEvent.change(screen.getByLabelText("Tipo de propiedad"), { target: { value: "1" } });
    expect(search.setPropertyTypeId).toHaveBeenCalledWith("1");
    fireEvent.submit(document.getElementById("home-search-filters"));
    expect(search.handleSearch).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Buscar en el mapa" }));
    expect(search.handleMapExplore).toHaveBeenCalled();
  });

  it("la búsqueda con IA se abre, vuelve a los filtros y aplica al listado", () => {
    vi.stubEnv("VITE_TEXT_SEARCH_ENABLED", "true");
    show(<HomeHero />);
    const filters = document.getElementById("home-search-filters");
    fireEvent.click(screen.getAllByRole("button", { name: "Buscar con IA" })[0]);
    expect(filters.hidden).toBe(true);
    fireEvent.click(screen.getAllByRole("button", { name: "Volver a los filtros" })[0]);
    expect(filters.hidden).toBe(false);
    fireEvent.click(screen.getAllByRole("button", { name: "Buscar con IA" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "aplicar IA" }));
    expect(screen.getByTestId("url").textContent).toBe("/search?operation=rent");
  });

  it("Publicar lleva a cada uno a su paso", () => {
    const { unmount } = show(<HomeCTA />);
    expect(screen.getByRole("link", { name: "Publicar propiedad" })).toHaveAttribute("href", "/register");
    unmount();
    mockAuth = { user: { role: "owner" }, isPublisher: true };
    show(<HomeCTA />);
    expect(screen.getByRole("link", { name: "Publicar propiedad" })).toHaveAttribute("href", "/dashboard/properties/create");
  });

  it("noticias: tres en escritorio y 'Ver más noticias' muestra el resto", () => {
    const { container } = show(<HomeNews />);
    const hidden = () => container.querySelectorAll(".noticia-card.md\\:\\!hidden").length;
    expect(hidden()).toBe(3);
    fireEvent.click(screen.getByRole("button", { name: "Ver más noticias" }));
    expect(hidden()).toBe(0);
  });

  it("el menú lateral va directo a comprar, alquilar o temporario", () => {
    const items = siteMenuSections().find((x) => x.title === "Buscar").items;
    const to = (label) => items.find((i) => i.label === label).to;
    expect(to("Comprar")).toBe("/search?operation=sale");
    expect(to("Alquilar")).toBe("/search?operation=rent");
    expect(to("Temporario")).toBe("/search?operation=temporary_rent");
  });
});
