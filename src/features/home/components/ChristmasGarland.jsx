import React from "react";

/**
 * Guirnalda navideña (pino nevado, lucecitas, esferas, cinta roja y moño) que separa el hero
 * del Home de "Propiedades destacadas". Imagen del usuario recortada y extendida en espejo por
 * los costados (`public/img/navidad/guirnalda.webp`); en el celular se ve el centro, con el moño.
 */
export default function ChristmasGarland() {
  return <div className="xmas-garland" aria-hidden="true" data-testid="christmas-garland" />;
}
