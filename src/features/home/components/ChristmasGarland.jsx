import React from "react";

// Guirnalda generada una sola vez (posiciones fijas): ramitas de pino, muérdago, esferas y moño.
const W = 1600;
const MID = 58;
const wave = (x) => MID + Math.sin(x / 95) * 6;

const SPRIGS = Array.from({ length: 170 }, (_, i) => {
  const x = (i * 9.6 + ((i * 7) % 9)) % (W + 20) - 10;
  const y = wave(x) + ((i * 13) % 19) - 9;
  const tilt = ((i * 37) % 70) - 35;
  const len = 32 + ((i * 11) % 14);
  const shade = ["#0f3d24", "#14532d", "#166534", "#1b6b3a"][i % 4];
  return { x, y, tilt, len, shade };
});

const LIGHTS = Array.from({ length: 60 }, (_, i) => {
  const x = 12 + i * 26.5 + ((i * 11) % 9);
  return { x, y: wave(x) + ((i * 23) % 26) - 13 };
});

const SNOW = Array.from({ length: 70 }, (_, i) => {
  const x = i * 23 + ((i * 17) % 13);
  return { x, y: wave(x) - 14 + ((i * 7) % 5), rx: 9 + ((i * 13) % 9), ry: 3.5 + ((i * 5) % 3) };
});

const MISTLETOE = [180, 520, 1080, 1420].map((x) => ({ x, y: wave(x) - 6 }));

const BAUBLES = Array.from({ length: 12 }, (_, i) => {
  const x = 70 + i * 133 + ((i * 29) % 30);
  const red = i % 2 === 0;
  return { x, y: wave(x) + 30 + ((i * 17) % 22), r: 12 + ((i * 5) % 5), red };
}).filter((b) => Math.abs(b.x - W / 2) > 90);

function Sprig({ x, y, tilt, len, shade }) {
  const needles = [];
  for (let k = 0; k < 7; k += 1) {
    const t = (k + 1) / 8;
    const px = t * len;
    needles.push(<line key={`a${k}`} x1={px} y1={0} x2={px - 8} y2={-12 + t * 4} />);
    needles.push(<line key={`b${k}`} x1={px} y1={0} x2={px - 8} y2={12 - t * 4} />);
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`} stroke={shade} strokeWidth="2.8" strokeLinecap="round">
      <line x1={-len / 2} y1={0} x2={len} y2={0} stroke="#3f2a14" strokeWidth="1.6" />
      <g transform={`translate(${-len / 2} 0)`}>{needles}</g>
    </g>
  );
}

function Bauble({ x, y, r, red }) {
  const fill = red ? "#d42a2a" : "#e2b33c";
  const dark = red ? "#8f1414" : "#a77a16";
  return (
    <g>
      <line x1={x} y1={y - r - 24} x2={x} y2={y - r} stroke="#c9962b" strokeWidth="1.2" />
      <rect x={x - 3} y={y - r - 4} width="6" height="5" rx="1" fill="#c9962b" />
      <circle cx={x} cy={y} r={r} fill={fill} stroke={dark} strokeWidth="1" />
      <circle cx={x - r / 3} cy={y - r / 3} r={r / 3.2} fill="#fff" opacity="0.55" />
    </g>
  );
}

function Mistletoe({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-9" cy="-4" rx="10" ry="4.5" fill="#6aa84f" transform="rotate(-25 -9 -4)" />
      <ellipse cx="9" cy="-4" rx="10" ry="4.5" fill="#7cb85e" transform="rotate(25 9 -4)" />
      <ellipse cx="0" cy="-9" rx="8" ry="4" fill="#5d9a45" transform="rotate(-80 0 -9)" />
      <circle cx="-3" cy="2" r="3.2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
      <circle cx="3" cy="3" r="3.2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
      <circle cx="0" cy="-2" r="3" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
    </g>
  );
}

function Bow({ x, y }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.35)`}>
      <path d="M-4 6 C -14 30, -20 44, -26 58 L -14 54 L -10 62 C -6 44, -2 26, 2 8 Z" fill="#b07a1a" />
      <path d="M4 6 C 14 30, 20 44, 26 58 L 14 54 L 10 62 C 6 44, 2 26, -2 8 Z" fill="#c98a1f" />
      <path d="M0 0 C -18 -26, -52 -22, -44 2 C -40 14, -16 12, 0 0 Z" fill="#e8a62c" stroke="#9a6512" strokeWidth="1.2" />
      <path d="M0 0 C 18 -26, 52 -22, 44 2 C 40 14, 16 12, 0 0 Z" fill="#dc9a22" stroke="#9a6512" strokeWidth="1.2" />
      <path d="M-30 -8 C -24 -14, -14 -12, -8 -4" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
      <ellipse cx="0" cy="1" rx="9" ry="8" fill="#c98a1f" stroke="#9a6512" strokeWidth="1" />
    </g>
  );
}

/**
 * Guirnalda navideña (pino nevado, lucecitas, muérdago, cinta roja con moño dorado y esferas) que separa la imagen
 * de fondo del Home de "Propiedades destacadas". Decorativa (`aria-hidden`).
 */
export default function ChristmasGarland() {
  const ribbon = (dir) => {
    const pts = [];
    for (let x = W / 2; dir > 0 ? x <= W + 40 : x >= -40; x += dir * 200) {
      pts.push(x);
    }
    return pts
      .slice(0, -1)
      .map((x, i) => {
        const nx = pts[i + 1];
        return `${i === 0 ? `M${x} ${MID}` : ""} Q ${(x + nx) / 2} ${MID + 44} ${nx} ${MID}`;
      })
      .join(" ");
  };

  return (
    <div className="xmas-garland" aria-hidden="true" data-testid="christmas-garland">
      <svg viewBox={`0 0 ${W} 140`} preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <filter id="xmas-garland-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <g>{SPRIGS.map((s, i) => <Sprig key={i} {...s} />)}</g>
        <g>{SPRIGS.filter((_, i) => i % 3 === 0).map((s, i) => <Sprig key={i} {...s} tilt={-s.tilt} />)}</g>
        <path d={ribbon(1)} fill="none" stroke="#c8102e" strokeWidth="8" strokeLinecap="round" />
        <path d={ribbon(-1)} fill="none" stroke="#c8102e" strokeWidth="8" strokeLinecap="round" />
        <g fill="#ffffff">
          {SNOW.map((n, i) => (
            <ellipse key={i} cx={n.x} cy={n.y} rx={n.rx} ry={n.ry} />
          ))}
        </g>
        <g>
          {LIGHTS.map((l, i) => (
            <g key={i}>
              <circle cx={l.x} cy={l.y} r="4.5" fill="#ffe08a" opacity="0.45" filter="url(#xmas-garland-glow)" />
              <circle cx={l.x} cy={l.y} r="2" fill="#fff6cf" />
            </g>
          ))}
        </g>
        {MISTLETOE.map((m, i) => <Mistletoe key={i} {...m} />)}
        {BAUBLES.map((b, i) => <Bauble key={i} {...b} />)}
        <Bow x={W / 2} y={MID - 4} />
      </svg>
    </div>
  );
}
