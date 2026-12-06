import React from "react";

export default function SearchAreaBanner({ token, unavailable, onClear, onMap }) {
  if (!token) return null;
  const button = "min-h-9 rounded px-2 font-semibold underline focus-visible:outline-blue-700";
  const territory = token.startsWith("territory:");
  const unavailableText = territory
    ? "La zona seleccionada ya no está disponible."
    : "El área venció. Podés volver al mapa para dibujar otra.";

  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
      <span role="status">{unavailable ? unavailableText : "Área de búsqueda activa"}</span>
      <button type="button" className={button} onClick={onClear}>Quitar área</button>
      {unavailable && <button type="button" className={button} onClick={onMap}>Volver al mapa</button>}
    </div>
  );
}
