import { Paintbrush, Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { PAINT_LIMIT } from "./useLocalityPaint";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const action = `inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold disabled:opacity-50 ${focus}`;

export function LocalityPaintButton({ onClick, editing }) {
  return <button type="button" onClick={onClick}
    className={`${action} min-h-11 border border-amber-200 bg-amber-50 text-amber-950 hover:bg-amber-100`}>
    <Paintbrush size={16} aria-hidden="true" /> {editing ? "Editar localidades coloreadas" : "Colorear localidades"}
  </button>;
}

export function LocalityPaintControls({ paint, features }) {
  const optionsControl = useRef(null);
  const count = paint.ids.size;
  const options = features.map(({ properties }) => properties).sort((a, b) => a.name.localeCompare(b.name, "es-AR"));

  useEffect(() => {
    optionsControl.current?.focus({ preventScroll: true });
  }, []);

  return <section aria-label="Colorear localidades" className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 sm:px-3">
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="min-w-0 flex-1 basis-full sm:basis-auto">
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Paintbrush size={16} aria-hidden="true" className="shrink-0 text-blue-700" />
          <span role="status">{count ? `${count} ${count === 1 ? "localidad coloreada" : "localidades coloreadas"}` : "Coloreá las localidades en el mapa"}</span>
        </p>
        <p className="mt-0.5 text-xs text-slate-700">
          {count === PAINT_LIMIT ? `Podés buscar en hasta ${PAINT_LIMIT} localidades a la vez.` : "Tocá una localidad para colorearla o quitarla."}
        </p>
      </div>
      <select ref={optionsControl} value="" onChange={(event) => paint.toggle(event.target.value)} disabled={paint.saving}
        aria-label="Marcar o quitar localidad"
        className={`min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900 sm:max-w-52 ${focus}`}>
        <option value="" disabled>Elegí una localidad</option>
        {options.map(({ id, name }) => <option key={id} value={id} disabled={count === PAINT_LIMIT && !paint.ids.has(id)}>
          {paint.ids.has(id) ? `✓ ${name} · marcado` : name}
        </option>)}
      </select>
      <div className="flex w-full flex-wrap items-center justify-end gap-1 sm:w-auto">
        <button type="button" onClick={paint.clear} disabled={!count || paint.saving}
          className={`${action} text-slate-700 hover:bg-white`}>Borrar</button>
        <button type="button" onClick={paint.cancel} disabled={paint.saving}
          className={`${action} text-slate-700 hover:bg-white`}>Cancelar</button>
        <button type="button" onClick={paint.apply} disabled={!count || paint.saving}
          className={`${action} grow bg-primary text-white enabled:hover:bg-blue-700 sm:grow-0`}>
          <Search size={16} aria-hidden="true" /> {paint.saving ? "Buscando…" : "Buscar en la selección"}
        </button>
      </div>
    </div>
    {paint.error && <p role="alert" className="mt-1.5 text-xs text-rose-800">{paint.error}</p>}
  </section>;
}
