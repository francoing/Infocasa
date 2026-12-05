import { describe, expect, it } from "vitest";
import { readPref, subscribePrefs, writePref } from "../../lib/christmasPrefs";

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

describe("christmasPrefs", () => {
  it("la nieve viene activada y recuerda la elección", () => {
    const s = memoryStorage();
    expect(readPref("snow", s)).toBe(true);
    writePref("snow", false, s);
    expect(readPref("snow", s)).toBe(false);
    writePref("snow", true, s);
    expect(readPref("snow", s)).toBe(true);
  });

  it("avisa a los suscriptos cuando cambia", () => {
    let calls = 0;
    const off = subscribePrefs(() => calls++);
    writePref("snow", false, memoryStorage());
    off();
    writePref("snow", true, memoryStorage());
    expect(calls).toBe(1);
  });
});
