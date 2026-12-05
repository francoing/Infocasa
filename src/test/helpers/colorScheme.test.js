import { describe, it, expect } from "vitest";
import { SCHEME_KEY, readSavedScheme, saveScheme, getInitialScheme, applyScheme } from "@/lib/colorScheme";

const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; }, data };
};
const win = (dark) => ({ matchMedia: () => ({ matches: dark }) });

describe("colorScheme (modo nocturno)", () => {
  it("lo guardado manda sobre el sistema", () => {
    expect(getInitialScheme(memoryStorage({ [SCHEME_KEY]: "light" }), win(true))).toBe("light");
    expect(getInitialScheme(memoryStorage({ [SCHEME_KEY]: "dark" }), win(false))).toBe("dark");
  });

  it("sin elección guardada sigue la preferencia del sistema", () => {
    expect(getInitialScheme(memoryStorage(), win(true))).toBe("dark");
    expect(getInitialScheme(memoryStorage(), win(false))).toBe("light");
  });

  it("ignora valores inválidos guardados", () => {
    expect(readSavedScheme(memoryStorage({ [SCHEME_KEY]: "rosa" }))).toBeNull();
  });

  it("saveScheme guarda la elección", () => {
    const st = memoryStorage();
    saveScheme("dark", st);
    expect(st.data[SCHEME_KEY]).toBe("dark");
  });

  it("applyScheme pone/saca la clase dark y el color-scheme", () => {
    const root = document.createElement("html");
    applyScheme("dark", root);
    expect(root.classList.contains("dark")).toBe(true);
    expect(root.style.colorScheme).toBe("dark");
    applyScheme("light", root);
    expect(root.classList.contains("dark")).toBe(false);
  });
});
