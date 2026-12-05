import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import ColorSchemeToggle from "@/common/components/ColorSchemeToggle";
import { SCHEME_KEY } from "@/lib/colorScheme";

describe("ColorSchemeToggle (modo nocturno)", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("alterna a nocturno, aplica la clase y recuerda la elección", () => {
    localStorage.setItem(SCHEME_KEY, "light");
    render(<ColorSchemeToggle />);
    const btn = screen.getByRole("button", { name: /activar modo nocturno/i });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(SCHEME_KEY)).toBe("dark");
    expect(screen.getByRole("button", { name: /activar modo claro/i })).toHaveAttribute("aria-pressed", "true");
  });

  it("arranca en nocturno si el usuario ya lo había elegido", () => {
    localStorage.setItem(SCHEME_KEY, "dark");
    render(<ColorSchemeToggle />);
    expect(screen.getByRole("button", { name: /activar modo claro/i })).toBeInTheDocument();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
