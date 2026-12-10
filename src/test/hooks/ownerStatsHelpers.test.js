import { describe, it, expect, beforeEach } from "vitest";
import {
  changeText,
  changeTrend,
  channelsText,
  dailyBars,
  duplicatesSummary,
  groupKey,
  loadDismissed,
  noViewsTip,
  reasonLabel,
  saveDismissed,
  visibleGroups,
} from "@/hooks/ownerStats.helpers";

const group = (ids, reasons = ["title"]) => ({ reasons, properties: ids.map((id) => ({ id })) });

describe("ownerStats.helpers", () => {
  beforeEach(() => window.localStorage.clear());

  it("cuenta la comparación en palabras", () => {
    expect(changeText(12, 30)).toBe("12 más que los 30 días anteriores");
    expect(changeText(-3, 7)).toBe("3 menos que los 7 días anteriores");
    expect(changeText(0, 90)).toBe("Igual que los 3 meses anteriores");
    expect([changeTrend(2), changeTrend(-1), changeTrend(0)]).toEqual(["up", "down", "same"]);
  });

  it("resume canales, consejo y barras", () => {
    expect(channelsText({ form: 3, whatsapp: 5, phone: 0 })).toBe("3 por formulario · 5 por WhatsApp");
    expect(channelsText({})).toBe("");
    expect(noViewsTip(0)).toBeNull();
    expect(noViewsTip(1)).toMatch(/^1 propiedad publicada no tuvo visitas/);
    expect(noViewsTip(4)).toMatch(/^4 propiedades publicadas no tuvieron visitas/);
    expect(dailyBars([{ date: "a", views: 2 }, { date: "b", views: 4 }]).map((b) => b.height)).toEqual([50, 100]);
    expect(dailyBars([{ date: "a", views: 0 }])[0].height).toBe(0);
  });

  it("filtra grupos descartados y propiedades eliminadas", () => {
    const groups = [group([8, 3]), group([5, 6, 7], ["price_area"])];
    expect(groupKey(groups[0])).toBe("3-8");
    expect(visibleGroups(groups, ["3-8"], [])).toHaveLength(1);
    // Al eliminar una de un par, el grupo desaparece; de un trío quedan dos.
    const left = visibleGroups(groups, [], [3, 5]);
    expect(left).toHaveLength(1);
    expect(left[0].properties.map((p) => p.id)).toEqual([6, 7]);
    expect(reasonLabel("price_area")).toBe("Mismo precio y superficie");
    expect(duplicatesSummary(0)).toMatch(/No encontramos/);
    expect(duplicatesSummary(2)).toMatch(/Encontramos 2 grupos/);
  });

  it("recuerda los descartes por usuario", () => {
    saveDismissed(7, ["1-2"]);
    expect(loadDismissed(7)).toEqual(["1-2"]);
    expect(loadDismissed(8)).toEqual([]);
    window.localStorage.setItem("infocasa:duplicadas-descartadas:9", "{roto");
    expect(loadDismissed(9)).toEqual([]);
  });
});
