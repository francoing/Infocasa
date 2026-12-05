import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SantaHat from "@/common/components/SantaHat";
import { isChristmasThemeActive } from "@/lib/seasonalTheme";

vi.mock("@/lib/seasonalTheme", () => ({ isChristmasThemeActive: vi.fn() }));

const avatar = <img src="/a.jpg" alt="Foto de Ana" />;

describe("SantaHat (gorrito navideño en fotos de perfil)", () => {
  beforeEach(() => vi.mocked(isChristmasThemeActive).mockReset());

  it("con el tema activo pone el gorrito sobre la foto", () => {
    vi.mocked(isChristmasThemeActive).mockReturnValue(true);
    render(<SantaHat>{avatar}</SantaHat>);
    expect(screen.getByRole("img", { name: "Foto de Ana" })).toBeInTheDocument();
    const hat = screen.getByTestId("santa-hat");
    expect(hat).toHaveAttribute("aria-hidden", "true");
    expect(hat.parentElement).toHaveClass("santa-hat-wrap");
  });

  it("con el tema apagado devuelve la foto sin gorrito ni envoltorio", () => {
    vi.mocked(isChristmasThemeActive).mockReturnValue(false);
    const { container } = render(<SantaHat>{avatar}</SantaHat>);
    expect(screen.queryByTestId("santa-hat")).not.toBeInTheDocument();
    expect(container.firstChild.tagName).toBe("IMG");
  });
});
