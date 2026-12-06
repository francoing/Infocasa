import React, { useId, useRef, useState } from "react";
import { MapPin, SlidersHorizontal, X } from "lucide-react";
import SearchFilterFields from "./SearchFilterFields";
import { filterGroups as groups, countFilters as count, filterGroupLabel as labelFor, filterValidationError } from "./searchFilterGroups";

const chip = "min-h-10 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";

function FilterSidebar({ form, applied, setField, onApply, onReset, onCrossView, crossViewLabel,
  crossViewIcon: CrossIcon, agencies, propertyTypes, locations, availableFeatures, total, hasInvalidRange }) {
  const [group, setGroup] = useState("property");
  const fieldsId = useId();
  const selected = groups.find((item) => item.id === group);

  return <aside aria-label="Filtros de búsqueda"
    className="absolute inset-0 hidden min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:flex">
    <header className="flex shrink-0 items-center gap-2.5 border-b border-slate-200 px-4 py-3">
      <SlidersHorizontal size={18} aria-hidden="true" className="text-blue-700" />
      <h2 className="text-base font-bold text-slate-900">Filtros</h2>
      {total > 0 && <span aria-label={`${total} filtros aplicados`}
        className="ml-auto rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-red-800">{total}</span>}
    </header>
    <div role="group" aria-label="Grupos de filtros" className="grid shrink-0 gap-1 border-b border-slate-200 p-2.5">
      {groups.map((item) => {
        const active = count(item.fields, applied);
        const summary = labelFor(item, applied, propertyTypes);
        return <button key={item.id} type="button" aria-pressed={group === item.id} aria-controls={fieldsId}
          onClick={() => setGroup(item.id)} title={summary && summary !== item.label ? summary : undefined}
          className={`flex min-h-10 min-w-0 items-center gap-2.5 rounded-lg border px-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-700 ${group === item.id ? "border-red-100 bg-red-50 text-red-900" : "border-transparent text-slate-700 hover:bg-slate-50"}`}>
          <item.icon size={16} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block">{item.label}</span>
            {summary && summary !== item.label && <span className="block truncate text-xs font-normal">{summary}</span>}
          </span>
          {active > 0 && <span aria-label={`${active} filtros aplicados`}
            className="rounded-full bg-white px-1.5 text-xs tabular-nums text-red-800">{active}</span>}
        </button>;
      })}
    </div>
    <div key={group} id={fieldsId} role="region" aria-label={selected.label}
      className="min-h-0 grow overflow-y-auto overscroll-contain px-4 py-3">
      <SearchFilterFields group={group} form={form} setField={setField} agencies={agencies}
        propertyTypes={propertyTypes} locations={locations} availableFeatures={availableFeatures} stacked />
    </div>
    <footer className="grid shrink-0 gap-2 border-t border-slate-200 bg-slate-50/70 p-3">
      {hasInvalidRange && <p role="alert" className="text-xs text-red-800">{hasInvalidRange}</p>}
      <button type="button" onClick={onApply} disabled={hasInvalidRange}
        className="min-h-11 rounded-lg bg-primary px-3 text-sm font-bold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50">
        Aplicar filtros
      </button>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <button type="button" onClick={onReset}
          className="min-h-9 rounded px-1.5 text-sm font-medium text-slate-700 underline underline-offset-4 hover:text-slate-900 focus-visible:outline-red-700">
          Restablecer
        </button>
        {onCrossView && <button type="button" onClick={() => onCrossView(form)} disabled={hasInvalidRange}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-red-700 disabled:opacity-50">
          <CrossIcon size={15} aria-hidden="true" /> {crossViewLabel}
        </button>}
      </div>
    </footer>
  </aside>;
}

export default function SearchFilters({
  form, applied = form, setField, onApply, onReset, onDismiss, onCrossView, crossViewLabel,
  crossViewIcon: CrossIcon = MapPin, agencies = [], propertyTypes = [], locations = [], availableFeatures = [], sidebar = false,
}) {
  const dialog = useRef(null);
  const headingId = useId();
  const confirmed = useRef(false);
  const [group, setGroup] = useState("property");
  const total = groups.reduce((sum, item) => sum + count(item.fields, applied), 0);
  const hasInvalidRange = filterValidationError(form);
  const open = (id) => {
    confirmed.current = false;
    setGroup(id);
    dialog.current.showModal();
  };

  const toolbar = (
    <section aria-label="Filtros de búsqueda"
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3 ${sidebar ? "lg:hidden" : "mb-5"}`}>
      <div className="flex min-w-0 items-center gap-2 whitespace-nowrap">
        <button type="button" onClick={() => open("property")} aria-haspopup="dialog"
          className={`${chip} inline-flex border-slate-900 bg-slate-900 text-white hover:bg-slate-800`}>
          <SlidersHorizontal size={16} aria-hidden="true" /> Filtros
          {total > 0 && <span className="rounded-full bg-white/15 px-1.5 text-xs tabular-nums">{total}</span>}
        </button>
        <div className="-my-1 hidden min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 sm:flex">
          {groups.map((item) => {
            const active = count(item.fields, applied);
            const label = labelFor(item, applied, propertyTypes);
            return <button key={item.id} type="button" onClick={() => open(item.id)} aria-haspopup="dialog" title={label}
              className={`inline-flex min-h-10 min-w-[4.5rem] items-center gap-1.5 rounded-lg border px-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-700 xl:px-2.5 ${active ? "border-red-200 bg-red-50 text-red-900 hover:bg-red-100" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
              <item.icon size={15} aria-hidden="true" className="shrink-0" />
              <span className="min-w-0 max-w-40 truncate">{label}</span>
              {active > 0 && <span className="shrink-0 text-xs tabular-nums">{active}</span>}
            </button>;
          })}
        </div>
        {onCrossView && <button type="button" onClick={() => onCrossView(form)} disabled={hasInvalidRange}
          className={`${chip} ml-auto inline-flex border-slate-200 text-slate-900 hover:bg-slate-50 disabled:opacity-50`}>
          <CrossIcon size={16} aria-hidden="true" /> {crossViewLabel}
        </button>}
      </div>

      <dialog ref={dialog} aria-labelledby={headingId} onClose={() => {
        if (!confirmed.current) onDismiss?.();
      }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none overflow-hidden rounded-t-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/40 sm:inset-0 sm:m-auto sm:max-w-2xl sm:rounded-2xl">
        <div className="flex max-h-[88dvh] flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
            <h2 id={headingId} className="text-lg font-bold">Filtros de propiedades</h2>
            <button type="button" onClick={() => dialog.current.close()} aria-label="Cerrar filtros"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-red-700">
              <X size={21} aria-hidden="true" />
            </button>
          </header>
          <div className="flex flex-wrap gap-2 border-b border-slate-200 px-4 py-3 sm:px-6" aria-label="Grupos de filtros" role="group">
            {groups.map((item) => <button key={item.id} type="button" aria-pressed={group === item.id} onClick={() => setGroup(item.id)}
              className={`${chip} ${group === item.id ? "border-red-200 bg-red-50 text-red-900" : "border-transparent text-slate-600 hover:bg-slate-50"}`}>
              {item.label}
            </button>)}
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            <SearchFilterFields group={group} form={form} setField={setField} agencies={agencies}
              propertyTypes={propertyTypes} locations={locations} availableFeatures={availableFeatures} />
            {hasInvalidRange && <p role="alert" className="mt-4 text-sm text-red-700">{hasInvalidRange}</p>}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 sm:px-6">
            <button type="button" onClick={() => { confirmed.current = true; onReset(); dialog.current.close(); }}
              className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 underline underline-offset-4 focus-visible:outline-red-700">
              Restablecer búsqueda
            </button>
            <div className="flex flex-wrap gap-2">
              {onCrossView && <button type="button" disabled={hasInvalidRange}
                onClick={() => { confirmed.current = true; dialog.current.close(); onCrossView(form); }}
                className={`${chip} inline-flex border-slate-200 text-slate-900 hover:bg-slate-50 disabled:opacity-50`}>
                <CrossIcon size={16} aria-hidden="true" /> {crossViewLabel}
              </button>}
              <button type="button" onClick={() => { confirmed.current = true; onApply(); dialog.current.close(); }} disabled={hasInvalidRange}
                className="min-h-11 rounded-lg bg-red-700 px-4 text-sm font-bold text-white hover:bg-red-800 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50">
                Aplicar filtros
              </button>
            </div>
          </footer>
        </div>
      </dialog>
    </section>
  );

  if (!sidebar) return toolbar;
  return <div className="relative min-w-0">
    <FilterSidebar form={form} applied={applied} setField={setField} onApply={onApply} onReset={onReset}
      onCrossView={onCrossView} crossViewLabel={crossViewLabel} crossViewIcon={CrossIcon} agencies={agencies}
      propertyTypes={propertyTypes} locations={locations} availableFeatures={availableFeatures}
      total={total} hasInvalidRange={hasInvalidRange} />
    {toolbar}
  </div>;
}
