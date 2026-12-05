import React from "react";

// Copos fijos (posiciones "aleatorias" pero estables entre renders): pocos, chicos y lentos.
const FLAKES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 2 + ((i * 7) % 3),
  duration: 18 + ((i * 13) % 14),
  delay: -((i * 29) % 30),
  drift: ((i % 2 === 0 ? 1 : -1) * (10 + ((i * 11) % 20))),
  opacity: 0.25 + ((i * 17) % 30) / 100,
}));

/**
 * Nieve MUY leve sobre todas las páginas (tema navideño). Decorativa: fija, no capta clics
 * y se oculta con `prefers-reduced-motion`. La monta `Layout` solo con el tema activo.
 */
export default function Snowfall() {
  return (
    <div className="xmas-snowfall" aria-hidden="true" data-testid="snowfall">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="xmas-flake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            "--drift": `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
