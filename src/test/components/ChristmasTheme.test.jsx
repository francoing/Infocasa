import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ChristmasHeaderTrim, { ChristmasHeaderBranch } from "@/common/components/ChristmasHeaderTrim";
import Snowfall from "@/common/components/Snowfall";
import ChristmasHero from "@/features/home/components/ChristmasHero";
import ChristmasGarland from "@/features/home/components/ChristmasGarland";

vi.mock("@/features/home/components/HomeSearchBox", () => ({
  default: () => <form aria-label="buscador" />,
}));

describe("Tema navideño", () => {
  it("ChristmasHeaderTrim: franja dorada con nieve, decorativa", () => {
    render(<ChristmasHeaderTrim />);
    const trim = screen.getByTestId("christmas-header-trim");
    expect(trim).toHaveAttribute("aria-hidden", "true");
    expect(trim).toHaveClass("xmas-header-trim");
    expect(trim.querySelector("svg.xmas-snow-bank")).not.toBeNull();
  });

  it("ChristmasHeaderBranch: rama de pino con esferas, decorativa", () => {
    render(<ChristmasHeaderBranch />);
    const branch = screen.getByTestId("christmas-header-branch");
    expect(branch).toHaveAttribute("aria-hidden", "true");
    expect(branch.querySelectorAll("circle").length).toBeGreaterThan(5);
  });

  it("ChristmasHero: imagen de campaña accesible, título, buscador navideño y guirnalda", () => {
    render(<ChristmasHero s={{}} />);
    expect(screen.getByRole("img", { name: /la llave de la navidad/i })).toHaveClass("xmas-hero-img");
    expect(screen.getByRole("heading", { level: 1, name: /encontrá tu próximo/i })).toBeInTheDocument();
    const search = screen.getByTestId("christmas-search");
    expect(search).toHaveClass("xmas-search");
    expect(search).toContainElement(screen.getByRole("form", { name: "buscador" }));
    expect(screen.getByTestId("christmas-garland")).toBeInTheDocument();
  });

  it("ChristmasGarland: moño, esferas y muérdago en un SVG decorativo", () => {
    const { container } = render(<ChristmasGarland />);
    expect(screen.getByTestId("christmas-garland")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("circle").length).toBeGreaterThan(20);
  });

  it("Snowfall: pocos copos, decorativos y que no tapan clics", () => {
    render(<Snowfall />);
    const snow = screen.getByTestId("snowfall");
    expect(snow).toHaveAttribute("aria-hidden", "true");
    expect(snow).toHaveClass("xmas-snowfall");
    expect(snow.children.length).toBeLessThanOrEqual(30);
  });
});
