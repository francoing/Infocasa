import React from "react";
import { Link } from "react-router-dom";
import { LocateFixed, PenLine, Pentagon, Undo2, X } from "lucide-react";

const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-50";
const neutral = `${button} border-slate-200 bg-white text-slate-800 hover:bg-slate-50`;
const primary = `${button} border-blue-700 bg-blue-700 text-white hover:bg-blue-800`;

export default function AreaControls({ area, editor, onStart, onCancel, onUndo, onApply, onClear, onEdit, listUrl, saving, error, paintButton }) {
  const { mode, points } = editor;
  const drawnArea = Boolean(area && onEdit);
  return (
    <section aria-label="Dibujar un área de búsqueda">
      <div className="flex flex-wrap items-center gap-2">
        {!mode && <>
          <span className={`mr-1 items-center gap-2 text-sm font-semibold text-slate-900 ${drawnArea ? "hidden sm:inline-flex" : area ? "inline-flex" : "explore-area-hint hidden"}`}>
            <LocateFixed size={17} className="text-blue-700" aria-hidden="true" />
            {area ? "Área activa" : "Buscar en un área"}
          </span>
          {!drawnArea && <>
            <button type="button" className={neutral} onClick={() => onStart("points")}><Pentagon size={16} aria-hidden="true" /> Por puntos</button>
            <button type="button" className={neutral} onClick={() => onStart("freehand")}><PenLine size={16} aria-hidden="true" /> A mano alzada</button>
            {paintButton}
          </>}
          {drawnArea && <>
            <Link className={primary} to={listUrl}>Listar</Link>
            <button type="button" className={neutral} onClick={onEdit}>Editar área</button>
          </>}
          {onClear && <button type="button" className={neutral} onClick={onClear}><X size={16} aria-hidden="true" /> Quitar área</button>}
        </>}
        {mode && <>
          <button type="button" className={primary} disabled={points.length < 3 || saving} onClick={onApply}>
            {saving ? "Aplicando…" : mode === "points" ? "Cerrar y aplicar" : "Aplicar área"}
          </button>
          {mode === "points" && <button type="button" className={neutral} onClick={onUndo} disabled={!points.length || saving}>
            <Undo2 size={16} aria-hidden="true" /> Deshacer
          </button>}
          <button type="button" className={neutral} disabled={saving} onClick={onCancel}>Cancelar</button>
        </>}
      </div>
      {mode && <p className="mt-2 text-xs text-slate-600" role="status">
        {mode === "points" && "Marcá al menos tres puntos. Con el mapa enfocado, Enter agrega un punto en el centro."}
        {mode === "freehand" && "Mantené presionado sobre el mapa y dibujá el contorno. Soltá para revisarlo."}
        {mode === "edit" && "Arrastrá los vértices para ajustar el contorno."}
      </p>}
      {error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}
    </section>
  );
}
