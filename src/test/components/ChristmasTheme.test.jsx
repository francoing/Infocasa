import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ChristmasLights from "@/common/components/ChristmasLights";
import ChristmasHero from "@/features/home/components/ChristmasHero";

vi.mock("@/features/home/components/HomeSearchBox", () => ({
  default: () => <form aria-label="buscador" />,
}));

describe("Tema navideño", () => {
  it("ChristmasLights: guirnalda decorativa oculta a lectores de pantalla", () => {
    render(<ChristmasLights />);
    const lights = screen.getByTestId("christmas-lights");
    expect(lights).toHaveAttribute("aria-hidden", "true");
    expect(lights.children.length).toBeGreaterThan(10);
  });

  it("ChristmasHero: título, buscador y texto de la campaña para lectores de pantalla", () => {
    render(<ChristmasHero s={{}} />);
    expect(screen.getByText(/la llave de la navidad/i)).toHaveClass("sr-only");
    expect(screen.getByRole("heading", { level: 1, name: /encontrá tu próximo/i })).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "buscador" })).toBeInTheDocument();
  });
});
