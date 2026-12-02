import { describe, it, expect } from "vitest";
import {
  cleanParams,
  deltaPercent,
  formatPercent,
  heatmapGrid,
  labelFor,
  peakCell,
  presetRange,
  shortDate,
  withShare,
  SOURCE_LABELS,
  csvFilename,
  formatKpi,
  rangeLabel,
} from "@/hooks/adminMetrics.helpers";

describe("adminMetrics.helpers", () => {
  it("presetRange incluye hoy", () => {
    expect(presetRange(7, new Date(2026, 11, 2))).toEqual({ from: "2026-11-26", to: "2026-12-02" });
    expect(presetRange(1, new Date(2026, 0, 1))).toEqual({ from: "2026-01-01", to: "2026-01-01" });
  });

  it("cleanParams saca vacíos pero deja el 0", () => {
    expect(cleanParams({ a: "", b: null, c: undefined, d: 0, e: "x" })).toEqual({ d: 0, e: "x" });
  });

  it("deltaPercent compara contra el período anterior", () => {
    expect(deltaPercent(150, 100)).toBe(50);
    expect(deltaPercent(50, 100)).toBe(-50);
    expect(deltaPercent(10, 0)).toBeNull();
  });

  it("heatmapGrid arma 7×24 y el máximo", () => {
    const { grid, max } = heatmapGrid([
      { weekday: 1, hour: 0, visits: 2 },
      { weekday: 7, hour: 23, visits: 9 },
      { weekday: 9, hour: 1, visits: 99 },
    ]);
    expect(grid).toHaveLength(7);
    expect(grid[0]).toHaveLength(24);
    expect(grid[0][0]).toBe(2);
    expect(grid[6][23]).toBe(9);
    expect(max).toBe(9);
  });

  it("peakCell devuelve la celda con más visitas o null", () => {
    expect(peakCell([{ weekday: 2, hour: 20, visits: 5 }, { weekday: 3, hour: 9, visits: 1 }])).toEqual({ weekday: 2, hour: 20, visits: 5 });
    expect(peakCell([{ weekday: 2, hour: 20, visits: 0 }])).toBeNull();
  });

  it("withShare calcula el porcentaje de cada fila", () => {
    expect(withShare([{ visits: 3 }, { visits: 1 }]).map((r) => r.share)).toEqual([75, 25]);
    expect(withShare([{ visits: 0 }])[0].share).toBe(0);
  });

  it("formatos y etiquetas", () => {
    expect(shortDate("2026-12-02")).toBe("02/12");
    expect(formatPercent(12.345)).toBe("12,3%");
    expect(labelFor(SOURCE_LABELS, "google")).toBe("Google");
    expect(labelFor(SOURCE_LABELS, "raro")).toBe("raro");
  });

  it("reportes: KPI, rango y nombre del CSV", () => {
    expect(formatKpi("conversion", 2.5)).toBe("2,5%");
    expect(formatKpi("visits", 1500)).toBe("1.500");
    expect(rangeLabel({ from: "2026-12-01", to: "2026-12-01" })).toBe("01/12");
    expect(rangeLabel({ from: "2026-11-23", to: "2026-11-29" })).toBe("23/11 al 29/11");
    expect(csvFilename("leads", { from: "2026-11-01", to: "2026-11-30" })).toBe("infocasa-leads-2026-11-01_2026-11-30.csv");
  });
});
