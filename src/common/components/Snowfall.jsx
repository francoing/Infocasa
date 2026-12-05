import React, { useEffect, useRef } from "react";

// Nieve "realista" pero discreta: copos con profundidad (los lejanos más chicos, lentos y
// tenues; los cercanos más grandes y nítidos), vaivén suave y un poco de viento. Se dibuja en
// un único <canvas> (liviano) que no capta clics. Pocos copos para que no moleste.

const MAX_FLAKES = 55;

function makeSprite(size, halo) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) return null;
  const r = size / 2;
  if (halo) {
    // sombra gris muy suave: separa el copo del fondo blanco (modo diurno)
    const h = g.createRadialGradient(r, r, r * 0.35, r, r, r);
    h.addColorStop(0, "rgba(71, 85, 105, 0.55)");
    h.addColorStop(1, "rgba(71, 85, 105, 0)");
    g.fillStyle = h;
    g.fillRect(0, 0, size, size);
  }
  const f = g.createRadialGradient(r, r, 0, r, r, r * 0.62);
  f.addColorStop(0, "rgba(255, 255, 255, 1)");
  f.addColorStop(0.55, "rgba(255, 255, 255, 0.92)");
  f.addColorStop(1, "rgba(240, 246, 255, 0)");
  g.fillStyle = f;
  g.fillRect(0, 0, size, size);
  return c;
}

function newFlake(w, h, spread = true) {
  const z = Math.random() ** 1.6; // más copos lejanos que cercanos
  return {
    x: Math.random() * w,
    y: spread ? Math.random() * h : -10,
    z,
    r: 1.2 + z * 3.3, // 1,2–4,5 px de radio
    vy: 14 + z * 42, // px/s
    alpha: 0.35 + z * 0.55,
    phase: Math.random() * Math.PI * 2,
    freq: 0.4 + Math.random() * 0.7,
    amp: 6 + z * 18,
  };
}

/**
 * Nieve sobre todas las páginas (tema navideño). Decorativa: fija, `aria-hidden`, sin clics y
 * oculta con `prefers-reduced-motion`. La monta `ChristmasEffects` si la persona no la apagó.
 */
export default function Snowfall() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext?.("2d");
    if (!ctx) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;

    const sprites = { light: makeSprite(32, true), dark: makeSprite(32, false) };
    let w = 0;
    let h = 0;
    let flakes = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(MAX_FLAKES, Math.round(w / 28));
      flakes = Array.from({ length: count }, () => newFlake(w, h));
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = performance.now();
    let t = 0;
    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      const wind = Math.sin(t * 0.13) * 6; // ráfaga suave y lenta
      const sprite = document.documentElement.classList.contains("dark") ? sprites.dark : sprites.light;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += (wind * (0.4 + f.z)) * dt;
        if (f.y > h + 10) flakes[i] = newFlake(w, h, false);
        if (f.x > w + 10) f.x = -10;
        else if (f.x < -10) f.x = w + 10;
        const x = f.x + Math.sin(t * f.freq + f.phase) * f.amp;
        const s = f.r * 2 * 1.6; // el sprite incluye el halo
        ctx.globalAlpha = f.alpha;
        if (sprite) ctx.drawImage(sprite, x - s / 2, f.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="xmas-snowfall" aria-hidden="true" data-testid="snowfall">
      <canvas ref={ref} className="xmas-snow-canvas" />
    </div>
  );
}
