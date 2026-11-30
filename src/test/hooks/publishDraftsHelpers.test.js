import { describe, it, expect } from "vitest";
import {
  draftIds,
  pruneSelection,
  publishErrorMessage,
  publishResultDetails,
  publishSummaryText,
  toggleId,
} from "@/hooks/publishDrafts.helpers";

const props = [
  { id: 1, status: "draft" },
  { id: 2, status: "published" },
  { id: 3, status: "draft" },
];

describe("publishDrafts.helpers", () => {
  it("draftIds / toggleId / pruneSelection", () => {
    expect(draftIds(props)).toEqual([1, 3]);
    expect(toggleId([1], 3)).toEqual([1, 3]);
    expect(toggleId([1, 3], 1)).toEqual([3]);
    expect(pruneSelection([1, 2, 3, 9], props)).toEqual([1, 3]);
  });

  it("publishSummaryText", () => {
    expect(publishSummaryText({ published: 1, pending_approval: 0, skipped: 0 })).toBe("1 publicada");
    expect(publishSummaryText({ published: 3, pending_approval: 1, skipped: 2 })).toBe("3 publicadas · 1 en revisión · 2 omitidas");
    expect(publishSummaryText({ published: 0, pending_approval: 0, skipped: 0 })).toBe("No había borradores para publicar.");
  });

  it("publishResultDetails solo devuelve las que tienen motivo", () => {
    const res = { results: [{ id: 1, reason: null }, { id: 2, reason: "En revisión" }] };
    expect(publishResultDetails(res)).toEqual([{ id: 2, reason: "En revisión" }]);
  });

  it("publishErrorMessage", () => {
    expect(publishErrorMessage({ errors: { ids: ["Podés publicar hasta 200"] } })).toBe("Podés publicar hasta 200");
    expect(publishErrorMessage({ message: "Necesitas una suscripción activa" })).toBe("Necesitas una suscripción activa");
    expect(publishErrorMessage(null)).toMatch(/no se pudieron/i);
  });
});
