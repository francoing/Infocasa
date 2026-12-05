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

  it("ChristmasHero: imagen de campaña optimizada, título y buscador", () => {
    const { container } = render(<ChristmasHero s={{}} />);
    const img = screen.getByRole("img", { name: /la llave de la navidad/i });
    expect(img).toHaveAttribute("src", "/img/navidad/navidad-hero-1600.jpg");
    const source = container.querySelector('source[type="image/webp"]');
    expect(source.getAttribute("srcset")).toContain("navidad-hero-2560.webp 2560w");
    expect(screen.getByRole("heading", { level: 1, name: /encontrá tu próximo/i })).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "buscador" })).toBeInTheDocument();
  });
});
