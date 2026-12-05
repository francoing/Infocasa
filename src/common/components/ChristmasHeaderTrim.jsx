import React from "react";

// Montículos de nieve sobre el borde inferior del header (más altos en las puntas).
const W = 1600;
const LUMPS = (() => {
  const out = [];
  let x = -20;
  let i = 0;
  while (x < W + 20) {
    const edge = Math.min(x, W - x) < 300;
    const w = (edge ? 70 : 45) + ((i * 37) % 50);
    const h = edge ? 12 + ((i * 13) % 6) - Math.max(0, Math.min(x, W - x)) / 50 : 2.5 + ((i * 7) % 3);
    out.push({ x, w, h });
    x += w * 0.7;
    i += 1;
  }
  return out;
})();
const SNOW_PATH =
  `M-20 40 ` +
  LUMPS.map(({ x, w, h }) => `L${x} 40 Q ${x + w / 2} ${40 - Math.max(h, 2.5) * 3.2} ${x + w} 40`).join(" ") +
  ` L${W + 20} 40 Z`;

/**
 * Borde inferior del header con el tema navideño: nieve acumulada sobre una franja dorada.
 * Decorativo; no ocupa alto extra en el layout.
 */
export default function ChristmasHeaderTrim() {
  return (
    <div className="xmas-header-trim" aria-hidden="true" data-testid="christmas-header-trim">
      <svg className="xmas-snow-bank" viewBox={`0 0 ${W} 40`} preserveAspectRatio="none">
        <path d={SNOW_PATH} fill="#ffffff" />
        <path d={SNOW_PATH} fill="none" stroke="#dbe4ee" strokeWidth="1" />
      </svg>
    </div>
  );
}

const NEEDLE_SPRIGS = [
  { x: 4, y: 52, a: -10, l: 80, c: "#14532d" },
  { x: 18, y: 30, a: -35, l: 70, c: "#166534" },
  { x: 30, y: 70, a: 22, l: 70, c: "#0f3d24" },
  { x: 50, y: 44, a: -5, l: 85, c: "#1b6b3a" },
  { x: 70, y: 22, a: -28, l: 75, c: "#14532d" },
  { x: 80, y: 64, a: 15, l: 80, c: "#166534" },
  { x: 105, y: 38, a: -12, l: 80, c: "#0f3d24" },
  { x: 125, y: 70, a: 28, l: 60, c: "#1b6b3a" },
  { x: 135, y: 26, a: -22, l: 70, c: "#166534" },
  { x: 150, y: 52, a: 6, l: 70, c: "#14532d" },
  { x: 2, y: 80, a: 35, l: 55, c: "#166534" },
];

function Sprig({ x, y, a, l, c }) {
  const needles = [];
  for (let k = 1; k < 10; k += 1) {
    const px = (k / 10) * l;
    needles.push(<line key={`u${k}`} x1={px} y1={0} x2={px - 10} y2={-13 + k * 0.6} />);
    needles.push(<line key={`d${k}`} x1={px} y1={0} x2={px - 10} y2={13 - k * 0.6} />);
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} strokeLinecap="round">
      <g stroke={c} strokeWidth="3.2">{needles}</g>
      <line x1={0} y1={0} x2={l} y2={0} stroke="#3f2a14" strokeWidth="1.6" />
    </g>
  );
}

/** Rama de pino con esferas y lucecitas detrás del logo (header navideño, desktop). */
export function ChristmasHeaderBranch() {
  return (
    <svg className="xmas-header-branch" viewBox="0 0 230 96" aria-hidden="true" data-testid="christmas-header-branch">
      <defs>
        <filter id="xmas-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      {NEEDLE_SPRIGS.map((s, i) => <Sprig key={i} {...s} />)}
      <g fill="#ffe9a8">
        {[[30, 40], [70, 46], [110, 40], [140, 52], [185, 44], [55, 70], [160, 70]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="3.4" filter="url(#xmas-glow)" opacity="0.9" />
            <circle cx={x} cy={y} r="1.6" fill="#fffbe6" />
          </g>
        ))}
      </g>
      {[
        { x: 48, y: 22, r: 9, c: "#d42a2a" },
        { x: 132, y: 22, r: 8, c: "#e2b33c" },
        { x: 92, y: 74, r: 9, c: "#e2b33c" },
        { x: 200, y: 70, r: 8, c: "#d42a2a" },
      ].map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r={b.r} fill={b.c} stroke="rgba(0,0,0,0.25)" />
          <circle cx={b.x - b.r / 3} cy={b.y - b.r / 3} r={b.r / 3} fill="#fff" opacity="0.6" />
        </g>
      ))}
    </svg>
  );
}
