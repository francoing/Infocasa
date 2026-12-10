import React from "react";
import { Link } from "react-router-dom";
import { LocateFixed, PenLine, Pentagon, Undo2, X } from "lucide-react";

const button = "pointer-events-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold shadow-sm backdrop-blur-md transition-colors motion-reduce:transition-none sm:px-4 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed";
const neutral = `${button} border-white/80 bg-white/75 text-slate-900 shadow-slate-900/15 enabled:hover:bg-white/95 disabled:bg-white/60 disabled:text-slate-600`;
const primary = `${button} border-blue-700/40 bg-blue-700/95 text-white shadow-blue-950/20 hover:bg-blue-800 disabled:border-white/80 disabled:bg-white/75 disabled:text-slate-600`;

export default function AreaControls({ area, editor, onStart, onCancel, onUndo, onApply, onClear, onEdit, listUrl, saving, error }) {
  const { mode, points } = editor;
  const drawnArea = Boolean(area && onEdit);
  return (
    <section aria-label="Dibujar un área de búsqueda" className="w-fit max-w-full">
      <div className="flex flex-wrap items-center gap-2">
        {!mode && <>
          {area && <span className="hidden items-center gap-1.5 rounded-lg border border-white/80 bg-white/85 px-2.5 py-1.5 text-xs font-semibold text-slate-800 backdrop-blur-md sm:inline-flex">
            <LocateFixed size={15} className="text-blue-700" aria-hidden="true" /> Área activa
          </span>}
          {!drawnArea && <>
            <button type="button" className={neutral} onClick={() => onStart("points")}><Pentagon size={16} aria-hidden="true" /> Por puntos</button>
            <button type="button" className={neutral} onClick={() => onStart("freehand")}><PenLine size={16} aria-hidden="true" /> A mano alzada</button>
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
            <Undo2 size={16} aria-hidden="true" className="hidden min-[375px]:inline" /> Deshacer
          </button>}
          <button type="button" className={neutral} disabled={saving} onClick={onCancel}>Cancelar</button>
        </>}
      </div>
      {mode && <p className="mt-2 w-fit max-w-80 rounded-lg border border-white/80 bg-white/85 px-2.5 py-1.5 text-xs text-slate-800 shadow-sm backdrop-blur-md" role="status">
        {mode === "points" && <>Marcá al menos tres puntos.<span className="sr-only sm:not-sr-only"> Con el mapa enfocado, Enter agrega un punto en el centro.</span></>}
        {mode === "freehand" && "Mantené presionado sobre el mapa y dibujá el contorno. Soltá para revisarlo."}
        {mode === "edit" && "Arrastrá los vértices para ajustar el contorno."}
      </p>}
      {error && <p role="alert" className="mt-2 w-fit max-w-80 rounded-lg border border-rose-200 bg-rose-50/95 px-2.5 py-1.5 text-xs text-rose-900 shadow-sm">{error}</p>}
    </section>
  );
}
