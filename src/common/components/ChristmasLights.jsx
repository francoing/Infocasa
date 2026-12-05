import React from "react";

const BULB_COLORS = ["#e11d2e", "#f5c542", "#2f7de1", "#22a35a", "#f8fafc"];
const BULBS = 28;

/** Guirnalda de luces navideñas (decorativa) para el borde inferior del header. */
export default function ChristmasLights() {
  return (
    <div className="xmas-lights" aria-hidden="true" data-testid="christmas-lights">
      {Array.from({ length: BULBS }, (_, i) => (
        <span
          key={i}
          className="xmas-bulb"
          style={{
            "--bulb": BULB_COLORS[i % BULB_COLORS.length],
            animationDelay: `${(i % 4) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}
