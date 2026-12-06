import React from "react";
import { act, render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Snowfall from "@/common/components/Snowfall";
import ChristmasHero from "@/features/home/components/ChristmasHero";
import ChristmasGarland from "@/features/home/components/ChristmasGarland";

vi.mock("@/features/home/components/HomeSearchBox", () => ({
  default: () => <form aria-label="buscador" />,
}));

describe("Tema navideño", () => {
  it("ChristmasHero: imagen de campaña accesible, título, buscador navideño y guirnalda", () => {
    render(<ChristmasHero s={{}} />);
    expect(screen.getByRole("img", { name: /la llave de la navidad/i })).toHaveClass("xmas-hero-img");
    expect(screen.getByRole("heading", { level: 1, name: /encontrá tu próximo/i })).toBeInTheDocument();
    const search = screen.getByTestId("christmas-search");
    expect(search).toHaveClass("xmas-search");
    expect(search).toContainElement(screen.getByRole("form", { name: "buscador" }));
    expect(screen.getByTestId("christmas-garland")).toBeInTheDocument();
    const santa = screen.getByTestId("christmas-santa");
    expect(santa).toHaveAttribute("aria-hidden", "true");
    expect(search).not.toContainElement(santa);
    expect(santa).toHaveClass("xmas-santa");
  });

  it("ChristmasHero: el fondo rota cada 5 minutos con fundido (día → tarde → noche)", async () => {
    const { setSceneIndex } = await import("@/lib/heroScenes");
    vi.useFakeTimers();
    act(() => setSceneIndex(0));
    const { container } = render(<ChristmasHero s={{}} />);
    expect(container.querySelector(".xmas-hero")).toHaveAttribute("data-scene", "dia");
    act(() => vi.advanceTimersByTime(5 * 60 * 1000));
    expect(container.querySelector(".xmas-hero")).toHaveAttribute("data-scene", "tarde");
    expect(container.querySelector(".xmas-scene--tarde.is-entering")).not.toBeNull();
    expect(container.querySelector(".xmas-scene--noche")).toBeNull();
    vi.useRealTimers();
  });

  it("ChristmasGarland: guirnalda decorativa (imagen) que separa el hero", () => {
    render(<ChristmasGarland />);
    const g = screen.getByTestId("christmas-garland");
    expect(g).toHaveAttribute("aria-hidden", "true");
    expect(g).toHaveClass("xmas-garland");
  });

  it("Snowfall: pocos copos, decorativos y que no tapan clics", () => {
    render(<Snowfall />);
    const snow = screen.getByTestId("snowfall");
    expect(snow).toHaveAttribute("aria-hidden", "true");
    expect(snow).toHaveClass("xmas-snowfall");
    expect(snow.children.length).toBeLessThanOrEqual(30);
  });
});
