import { describe, it, expect } from "vitest";
import { isChristmasThemeActive, CHRISTMAS_THEME } from "@/lib/seasonalTheme";

describe("isChristmasThemeActive", () => {
  const on = { enabled: true, until: "2027-01-07" };

  it("activo dentro de la ventana", () => {
    expect(isChristmasThemeActive(new Date("2026-12-24T20:00:00"), on)).toBe(true);
    expect(isChristmasThemeActive(new Date("2027-01-07T22:00:00"), on)).toBe(true);
  });

  it("se apaga solo después de `until`", () => {
    expect(isChristmasThemeActive(new Date("2027-01-08T00:00:01"), on)).toBe(false);
  });

  it("con enabled=false está apagado aunque esté en fecha", () => {
    expect(isChristmasThemeActive(new Date("2026-12-24T20:00:00"), { ...on, enabled: false })).toBe(false);
  });

  it("sin `until` queda activo mientras enabled sea true", () => {
    expect(isChristmasThemeActive(new Date("2030-06-01"), { enabled: true })).toBe(true);
  });

  it("la config por defecto tiene un flag y una fecha de fin", () => {
    expect(typeof CHRISTMAS_THEME.enabled).toBe("boolean");
    expect(CHRISTMAS_THEME.until).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
