import React from "react";
import { isChristmasThemeActive } from "../../lib/seasonalTheme";

/** Gorrito navideño (SVG decorativo). Se escala con el avatar que lo contiene. */
function HatSvg() {
  return (
    <svg
      viewBox="0 0 100 80"
      className="santa-hat"
      aria-hidden="true"
      focusable="false"
      data-testid="santa-hat"
    >
      <path d="M16 62 C 26 30, 48 6, 78 12 C 88 14, 94 26, 86 36 C 76 27, 64 34, 62 62 Z" fill="#d42a2a" />
      <path d="M40 62 C 46 40, 60 22, 78 12 C 70 22, 64 36, 62 62 Z" fill="#a51d1d" opacity="0.55" />
      <rect x="8" y="55" width="66" height="17" rx="8.5" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
      <circle cx="87" cy="37" r="9" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Envuelve una foto de perfil (o el círculo con la inicial) y le pone un gorrito de Navidad
 * mientras el tema navideño esté activo (`lib/seasonalTheme`). Apagado devuelve el avatar tal cual.
 */
export default function SantaHat({ children, className = "" }) {
  if (!isChristmasThemeActive()) return children;
  return (
    <span className={`santa-hat-wrap ${className}`.trim()}>
      {children}
      <HatSvg />
    </span>
  );
}
