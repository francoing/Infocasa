import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * Guardia del modo nocturno (v2.2): toda utilidad de color "de modo claro" que se use en el
 * front (fondo claro, texto oscuro, borde claro) tiene que estar traducida a un token en
 * src/styles/dark-mode.css. Si agregás una clase nueva (ej. `text-slate-800` en un componente
 * nuevo ya está cubierta; `text-sky-700` no), este test te avisa para sumarla a la paleta.
 */

const ROOT = path.resolve(__dirname, "../..");
const CSS = fs.readFileSync(path.join(ROOT, "styles/dark-mode.css"), "utf8");

// Se quedan igual en modo nocturno a propósito (islas claras de marca, ver la sección 7 del CSS).
const KEEP = new Set([
  "bg-yellow-400", "bg-amber-300", "bg-amber-400",
  "text-yellow-500", "text-yellow-600", "text-amber-500", "text-orange-500", "text-orange-600",
]);

const NEUTRAL = new Set(["slate", "gray", "stone", "zinc", "neutral"]);
const VARIANT = /^((?:hover|focus|disabled|group-hover|active|placeholder|peer-checked):)?/;

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return e.name === "test" || e.name === "mock" ? [] : walk(p);
  return /\.(jsx?|tsx?)$/.test(e.name) ? [p] : [];
});

const luminance = (hex) => {
  const h = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** ¿Esta utilidad se ve mal sobre gris oscuro si no se traduce? */
const isLightModeOnly = (cls) => {
  const base = cls.replace(VARIANT, "");
  let m = base.match(/^(bg|text|border)-(white|black|[a-z]+)(?:-(\d{2,3}))?(?:\/(\d+))?$/);
  if (m) {
    const [, kind, family, shadeStr, alphaStr] = m;
    const shade = Number(shadeStr);
    const alpha = alphaStr ? Number(alphaStr) : 100;
    if (family === "white") return kind === "bg" && alpha >= 70;
    if (family === "black" || family === "primary" || family === "transparent" || family === "current") return false;
    if (!shadeStr) return false;
    if (kind === "text") return NEUTRAL.has(family) ? shade >= 500 : shade >= 600;
    if (alpha < 30) return false; // velos translúcidos sobre fotos o fondos de color
    return NEUTRAL.has(family) ? shade <= 300 : shade <= 200;
  }
  m = base.match(/^(bg|text)-\[#([0-9a-fA-F]{3,6})\](?:\/(\d+))?$/);
  if (m) {
    const [, kind, hex] = m;
    const lum = luminance(hex);
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    const gray = new Set([full.slice(0, 2), full.slice(2, 4), full.slice(4, 6)].map((x) => x.toLowerCase())).size === 1;
    return kind === "text" ? lum < 0.2 : !gray && lum < 0.03 && lum > 0.005; // texto oscuro / fondo azul marino (no gris)
  }
  return false;
};

const cssSelector = (cls) => "." + cls.replace(/([[\]#/:.])/g, "\\$1");

const collectClasses = () => {
  const found = new Map();
  for (const file of walk(ROOT)) {
    const src = fs.readFileSync(file, "utf8");
    const re = /(?<![\w-])((?:(?:hover|focus|disabled|group-hover|active|placeholder):)?(?:bg|text|border)-(?:\[#[0-9a-fA-F]{3,6}\]|[a-z]+(?:-\d{2,3})?)(?:\/\d+)?)(?![\w-])/g;
    for (const [, cls] of src.matchAll(re)) if (!found.has(cls)) found.set(cls, path.relative(ROOT, file));
  }
  return found;
};

describe("Modo nocturno — paleta semántica", () => {
  it("toda utilidad de color de modo claro usada en el front está traducida en dark-mode.css", () => {
    const missing = [...collectClasses()]
      .filter(([cls]) => isLightModeOnly(cls) && !KEEP.has(cls.replace(VARIANT, "")))
      .filter(([cls]) => !CSS.includes(cssSelector(cls)))
      .map(([cls, file]) => `${cls}  (${file})`);
    expect(missing).toEqual([]);
  });

  it("los fondos de modo nocturno son grises neutros (sin tinte azul ni verde)", () => {
    for (const token of ["--ic-bg", "--ic-surface", "--ic-surface-sunken", "--ic-surface-raised", "--ic-surface-strong"]) {
      const hex = CSS.match(new RegExp(`${token}:\\s*#([0-9a-f]{6})`, "i"))?.[1];
      expect(hex, token).toBeTruthy();
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
      expect(r === g && g === b, `${token} #${hex} debe ser gris neutro`).toBe(true);
    }
  });

  it("clasifica bien las utilidades", () => {
    expect(isLightModeOnly("bg-white")).toBe(true);
    expect(isLightModeOnly("bg-white/10")).toBe(false);
    expect(isLightModeOnly("text-slate-900")).toBe(true);
    expect(isLightModeOnly("text-slate-300")).toBe(false);
    expect(isLightModeOnly("text-[#4a4a49]")).toBe(true);
    expect(isLightModeOnly("text-[#ffda31]")).toBe(false);
    expect(isLightModeOnly("bg-[#0a192f]")).toBe(true);
    expect(isLightModeOnly("hover:bg-slate-50")).toBe(true);
    expect(isLightModeOnly("bg-emerald-600")).toBe(false);
  });
});
