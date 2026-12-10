import React, { useId, useLayoutEffect, useRef, useState } from "react";
import { MapPin, SlidersHorizontal, X } from "lucide-react";
import useDraftResultCount from "../../../hooks/useDraftResultCount";
import { buildSearchQueryString } from "../../../hooks/properties.query";
import { readFilters, updateFilter } from "../search.helpers";
import SearchFilterFields from "./SearchFilterFields";
import SearchModeControls from "./SearchModeControls";
import { applyTextFilters } from "../textSearch.helpers";
import { countFilters, filterGroups, filterGroupLabel, filterValidationError } from "./searchFilterGroups";

const groups = ["location", "property", "price", "extras"].map((id) => filterGroups.find((item) => item.id === id));
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const button = `min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors ${focus}`;

export default function SearchFilters({
  applied, onApply, onCrossView, crossViewLabel, crossViewIcon: CrossIcon = MapPin,
  agencies = [], propertyTypes = [], locations = [], availableFeatures = [], resultCount, renderControls,
}) {
  const dialog = useRef(null);
  const body = useRef(null);
  const dialogId = useId();
  const initialGroup = useRef(null);
  const [draft, setDraft] = useState(applied);
  const [isOpen, setOpen] = useState(false);
  const [searchReset, setSearchReset] = useState(0);
  const total = groups.reduce((sum, group) => sum + countFilters(group.fields, applied), Number(Boolean(applied.areaToken)));
  const invalid = filterValidationError(draft);
  const draftQuery = buildSearchQueryString({ ...draft, page: 1 });
  const changed = draftQuery !== buildSearchQueryString({ ...applied, page: 1 });
  const previewCount = useDraftResultCount(draftQuery, isOpen && !invalid && (changed || resultCount == null));
  const count = changed || resultCount == null ? previewCount : resultCount;
  const countLabel = Number.isInteger(count)
    ? `Mostrar ${count.toLocaleString("es-AR")} ${count === 1 ? "propiedad" : "propiedades"}`
    : "Aplicar filtros";

  useLayoutEffect(() => {
    if (!isOpen) return;
    const target = initialGroup.current
      ? document.getElementById(`${dialogId}-${initialGroup.current}`) : null;
    body.current.scrollTop = target ? Math.max(0, target.offsetTop - 16) : 0;
    target?.querySelector("h3")?.focus({ preventScroll: true });
  }, [dialogId, isOpen]);

  const open = (groupId) => {
    initialGroup.current = groupId;
    setDraft(applied);
    dialog.current.showModal();
    setOpen(true);
  };

  const close = () => dialog.current.close();
  const apply = () => {
    if (invalid) return;
    onApply(draft);
    close();
  };

  return <>
    {renderControls ? renderControls({ open, dialogId, isOpen, total }) :
      <section aria-label="Filtros de búsqueda" className="mb-3 flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:mb-4 sm:p-2.5">
    <button type="button" onClick={() => open()} aria-haspopup="dialog" aria-controls={dialogId} aria-expanded={isOpen}
      className={`${button} inline-flex border-transparent bg-primary text-white hover:brightness-95`}>
      <SlidersHorizontal size={17} aria-hidden="true" /> Filtros
      {total > 0 && <span aria-label={`${total} filtros activos`} className="rounded-full bg-white/20 px-1.5 text-xs tabular-nums">{total}</span>}
    </button>
    <div className="hidden min-w-0 flex-1 items-center gap-2 overflow-x-auto rounded-lg px-0.5 py-1 sm:flex" role="group" aria-label="Accesos rápidos a los filtros">
      {groups.map((group) => {
        const active = countFilters(group.fields, applied) + Number(group.id === "location" && Boolean(applied.areaToken));
        const summary = group.id === "location" && applied.areaToken ? "Área seleccionada" : filterGroupLabel(group, applied, propertyTypes);
        return <button type="button" key={group.id} aria-haspopup="dialog" aria-controls={dialogId} title={summary}
          onClick={() => open(group.id)} className={`${button} inline-flex ${active ? "border-blue-200 bg-blue-50 text-blue-900" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
          <group.icon size={15} aria-hidden="true" />
          <span className="max-w-36 truncate">{summary}</span>
        </button>;
      })}
    </div>
    {onCrossView && <button type="button" onClick={() => onCrossView(applied)}
      className={`${button} ml-auto inline-flex border-slate-200 bg-white text-slate-800 hover:bg-slate-50`}>
      <CrossIcon size={16} aria-hidden="true" /> {crossViewLabel}
    </button>}
      </section>}

    <dialog id={dialogId} ref={dialog} aria-labelledby={`${dialogId}-title`} onClose={() => setOpen(false)}
      onClick={(event) => { if (event.target === dialog.current) close(); }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/50 sm:inset-0 sm:m-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-[42rem] sm:rounded-2xl">
      <div className="flex max-h-[calc(94dvh-2px)] min-h-0 flex-col sm:max-h-[calc(100dvh-3rem-2px)]">
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-6">
          <h2 id={`${dialogId}-title`} className="text-lg font-bold">Filtros</h2>
          <button type="button" aria-label="Cerrar filtros" onClick={close} className={`grid h-11 w-11 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 ${focus}`}>
            <X size={22} aria-hidden="true" />
          </button>
        </header>
        <div ref={body} className="relative min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6">
          {isOpen && <SearchModeControls key={searchReset} operationSectionId={`${dialogId}-operation`} operation={draft.operation} propertyTypes={propertyTypes} areaActive={Boolean(draft.areaToken)}
            onOperation={(operation) => setDraft((previous) => ({ ...previous, operation }))}
            onProposal={(proposal) => setDraft((previous) => applyTextFilters(previous, proposal))} />}
          {isOpen && groups.map((group) => <section key={group.id} id={`${dialogId}-${group.id}`}
            aria-labelledby={`${dialogId}-${group.id}-heading`} className="border-b border-slate-200 py-5 last:border-0">
            <h3 id={`${dialogId}-${group.id}-heading`} tabIndex={-1} className="mb-3 flex items-center gap-2 text-base font-bold focus:outline-none">
              <group.icon size={17} aria-hidden="true" className="text-slate-500" />
              {group.id === "location" ? "¿Dónde buscás?" : group.label}
            </h3>
            {group.id === "location" && draft.areaToken && <p className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-900">Hay un área seleccionada para esta búsqueda.</p>}
            <SearchFilterFields group={group.id} form={draft} setField={(key, value) => setDraft((previous) => updateFilter(previous, key, value))}
              agencies={agencies} propertyTypes={propertyTypes} locations={locations} availableFeatures={availableFeatures} />
          </section>)}
        </div>
        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          {invalid && <p role="alert" className="mb-2 text-sm font-medium text-red-800">{invalid}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={() => {
              setDraft({ ...readFilters(new URLSearchParams()), sort: applied.sort });
              setSearchReset((previous) => previous + 1);
            }}
              className={`min-h-11 rounded-lg px-2 text-sm font-semibold text-slate-700 underline underline-offset-4 ${focus}`}>Limpiar filtros</button>
            <button type="button" onClick={apply} disabled={Boolean(invalid)}
              className={`${button} inline-flex justify-center border-transparent bg-primary text-white hover:brightness-95 disabled:opacity-50`}>{countLabel}</button>
          </div>
        </footer>
      </div>
    </dialog>
  </>;
}
