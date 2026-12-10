import { Paintbrush, Search } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { PAINT_LIMIT } from "./useLocalityPaint";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const action = `inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors disabled:opacity-50 ${focus}`;

export function LocalityPaintButton({ onClick, editing }) {
  return <button type="button" onClick={onClick}
    className={`${action} border border-slate-200 bg-white text-slate-800 hover:border-blue-200 hover:bg-blue-50`}>
    <Paintbrush size={16} aria-hidden="true" className="text-blue-700" />
    {editing ? "Editar localidades coloreadas" : "Colorear localidades"}
  </button>;
}

export function LocalityPaintControls({ paint, features }) {
  const optionsControl = useRef(null);
  const hintId = useId();
  const count = paint.ids.size;
  const options = features.map(({ properties }) => properties).sort((a, b) => a.name.localeCompare(b.name, "es-AR"));

  useEffect(() => {
    optionsControl.current?.focus({ preventScroll: true });
  }, []);

  return <section aria-label="Colorear localidades" className="rounded-xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-wrap items-center gap-3 p-3">
      <div className="flex min-w-0 flex-[2_1_13rem] items-start gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700" aria-hidden="true">
          <Paintbrush size={16} />
        </span>
        <div className="min-w-0">
          <p role="status" className="text-sm font-bold text-slate-900">
            {count ? `${count} ${count === 1 ? "localidad coloreada" : "localidades coloreadas"}` : "Coloreá las localidades en el mapa"}
          </p>
          <p id={hintId} className="mt-0.5 text-xs leading-snug text-slate-600">
            {count === PAINT_LIMIT ? `Podés buscar en hasta ${PAINT_LIMIT} localidades a la vez.` : "Tocá una localidad para marcarla o quitarla."}
          </p>
        </div>
      </div>
      <select ref={optionsControl} value="" onChange={(event) => paint.toggle(event.target.value)} disabled={paint.saving}
        aria-label="Marcar o quitar localidad" aria-describedby={hintId}
        className={`min-h-11 min-w-0 flex-[1_1_10rem] rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-500 ${focus}`}>
        <option value="" disabled>Elegí una localidad</option>
        {options.map(({ id, name }) => <option key={id} value={id} disabled={count === PAINT_LIMIT && !paint.ids.has(id)}>
          {paint.ids.has(id) ? `✓ ${name} · marcado` : name}
        </option>)}
      </select>
    </div>
    {paint.error && <p role="alert" className="px-3 pb-3 text-xs text-blue-800">{paint.error}</p>}
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-[calc(0.75rem-1px)] border-t border-slate-200 bg-slate-50/80 px-2 py-2 sm:px-3">
      <div className="flex flex-wrap items-center gap-0.5">
        <button type="button" onClick={paint.clear} disabled={!count || paint.saving} aria-label="Limpiar selección"
          className={`${action} text-slate-700 enabled:hover:bg-slate-200`}>Limpiar</button>
        <button type="button" onClick={paint.cancel} disabled={paint.saving}
          className={`${action} text-slate-700 enabled:hover:bg-slate-200`}>Cancelar</button>
      </div>
      <button type="button" onClick={paint.apply} disabled={!count || paint.saving}
        className={`${action} ml-auto grow bg-blue-700 text-white enabled:hover:bg-blue-800 min-[420px]:grow-0`}>
        <Search size={16} aria-hidden="true" /> {paint.saving ? "Buscando…" : "Buscar en la selección"}
      </button>
    </div>
  </section>;
}
