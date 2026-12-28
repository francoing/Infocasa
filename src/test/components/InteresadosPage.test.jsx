import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import InteresadosPage, { interesadosCta } from "@/features/auth/pages/InteresadosPage";

describe("Landing de interesados", () => {
  it("CTA final según quién navega", () => {
    expect(interesadosCta(null).to).toBe("/register");
    expect(interesadosCta({ role: "buyer" }).to).toBe("/dashboard/search-alerts/create");
    expect(interesadosCta({ role: "owner" }).to).toBe("/search");
  });

  it("muestra el título y los accesos a buscar y al mapa", () => {
    render(<MemoryRouter><InteresadosPage /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: /próximo hogar/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /buscar propiedades/i })).toHaveAttribute("href", "/search");
    expect(screen.getByRole("link", { name: /explorar el mapa/i })).toHaveAttribute("href", "/explore");
  });
});
