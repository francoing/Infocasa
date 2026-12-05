import React from "react";

/**
 * Borde inferior del header con el tema navideño: franja dorada con nieve que "gotea"
 * por debajo (decorativa, no ocupa alto en el layout).
 */
export default function ChristmasHeaderTrim() {
  return (
    <div className="xmas-header-trim" aria-hidden="true" data-testid="christmas-header-trim">
      <div className="xmas-snow-drips" />
    </div>
  );
}
