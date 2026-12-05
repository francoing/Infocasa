import React from "react";
import { isChristmasThemeActive } from "../../lib/seasonalTheme";

/**
 * Imagotipo de Infocasa. Con el tema navideño activo muestra el logo de Navidad
 * (casita nevada con muérdago, PNG/WebP sin fondo y recortado al contenido). Como ese
 * archivo no tiene márgenes transparentes, usa `xmasClassName` para su tamaño si se pasa.
 */
export default function Logo({ className = "", size = "text-2xl", white = false, xmasClassName }) {
  // Mapeamos tamaños de texto a alturas aproximadas para el imagotipo
  const heightClass = size.includes("text-3xl")
    ? "h-12"
    : size.includes("text-xl")
    ? "h-8"
    : "h-10";

  const onError = (e) => {
    // Fallback visual para detectar si la imagen no carga
    console.error("No se pudo cargar el logo:", e.currentTarget.src);
    e.currentTarget.style.outline = "2px dashed #ff0019";
  };

  if (isChristmasThemeActive()) {
    return (
      <picture>
        <source srcSet="/img/navidad/logo-navidad.webp" type="image/webp" />
        <img
          src="/img/navidad/logo-navidad.png"
          alt="Infocasa"
          data-testid="logo-navidad"
          className={`object-contain ${xmasClassName ?? `${heightClass} ${className}`}`}
          onError={onError}
        />
      </picture>
    );
  }

  return (
    <img
      src="/img/imagotipo-horizontal.png"
      alt="Infocasa"
      className={`object-contain ${heightClass} ${className}`}
      style={{ filter: white ? "brightness(0) invert(1)" : "none" }}
      onError={onError}
    />
  );
}
