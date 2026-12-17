import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach } from "vitest";
import WelcomeModal, { WELCOME_VIDEO } from "@/features/home/components/WelcomeModal";
import InteresadosPage, { interesadosCta } from "@/features/auth/pages/InteresadosPage";

const KEY = "infocasa_welcome_v2_seen";

const renderModal = (props = {}) =>
  render(
    <MemoryRouter>
      <WelcomeModal {...props} />
    </MemoryRouter>
  );

describe("WelcomeModal (video + ¿Qué sos?)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("primera visita → muestra el video y la pregunta con las tres landings", () => {
    renderModal();
    expect(screen.getByRole("heading", { name: /qué sos/i })).toBeInTheDocument();
    const video = screen.getByLabelText(/video de infocasa/i);
    expect(video).toHaveAttribute("src", WELCOME_VIDEO.src);
    expect(video.muted).toBe(true);
    expect(screen.getByRole("link", { name: /inmobiliaria/i })).toHaveAttribute("href", "/plan-fundador");
    expect(screen.getByRole("link", { name: /dueño directo/i })).toHaveAttribute("href", "/publicar-gratis");
    expect(screen.getByRole("link", { name: /interesado/i })).toHaveAttribute("href", "/interesados");
  });

  it("el botón de sonido activa y silencia el video", () => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /activar sonido/i }));
    expect(screen.getByLabelText(/video de infocasa/i).muted).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /silenciar video/i }));
    expect(screen.getByLabelText(/video de infocasa/i).muted).toBe(true);
  });

  it("ya visto → no se muestra", () => {
    localStorage.setItem(KEY, "1");
    renderModal();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("enabled=false (usuario logueado) → no se muestra", () => {
    renderModal({ enabled: false });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it.each([["Cerrar"], [/seguir explorando/i]])("cerrar con '%s' → marca como visto", (name) => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name }));
    expect(localStorage.getItem(KEY)).toBe("1");
  });

  it("elegir una opción → marca como visto", () => {
    renderModal();
    fireEvent.click(screen.getByRole("link", { name: /interesado/i }));
    expect(localStorage.getItem(KEY)).toBe("1");
  });

  it("Escape → cierra y marca como visto", () => {
    renderModal();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(localStorage.getItem(KEY)).toBe("1");
  });

  it("click en el backdrop → marca como visto", () => {
    const { container } = renderModal();
    fireEvent.click(container.firstChild);
    expect(localStorage.getItem(KEY)).toBe("1");
  });
});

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
