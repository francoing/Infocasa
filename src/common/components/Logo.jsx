import React from "react";

/**
 * Imagotipo horizontal de Infocasa. `tight` usa la versión recortada al contenido (sin márgenes
 * transparentes), para controlar el tamaño con la altura. `white` lo pinta completamente blanco.
 */
export default function Logo({ className = "", size = "text-2xl", white = false, tight = false }) {
  // Mapeamos tamaños de texto a alturas aproximadas para el imagotipo
  const heightClass = size.includes("text-3xl")
    ? "h-12"
    : size.includes("text-xl")
    ? "h-8"
    : "h-10";

  const img = (
    <img
      src={tight ? "/img/imagotipo-horizontal-recortado.png" : "/img/imagotipo-horizontal.png"}
      alt="Infocasa"
      data-testid="site-logo"
      className={`object-contain ${tight ? "" : heightClass} ${className}`.trim()}
      style={{ filter: white ? "brightness(0) invert(1)" : "none" }}
      onError={(e) => {
        // Fallback visual para detectar si la imagen no carga
        console.error("No se pudo cargar el logo:", e.currentTarget.src);
        e.currentTarget.style.outline = "2px dashed #ff0019";
      }}
    />
  );

  if (!tight) return img;
  return (
    <picture>
      <source srcSet="/img/imagotipo-horizontal-recortado.webp" type="image/webp" />
      {img}
    </picture>
  );
}
