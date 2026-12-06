import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight, MapPin, SlidersHorizontal, X } from "lucide-react";
import { readFilters, updateFilter } from "../search.helpers";
import SearchFilterFields from "./SearchFilterFields";
import { countFilters, filterGroupLabel, filterGroups, filterValidationError } from "./searchFilterGroups";

const desktopQuery = "(min-width: 1024px)";
const defaultFilters = readFilters(new URLSearchParams());
const locationFields = ["areaToken", "lat", "lng", "bbox"];
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";
const button = `min-h-10 rounded-lg border px-3 text-sm font-semibold ${focusRing}`;

function resetGroup(filters, group) {
  const keys = group.id === "location" ? [...group.fields, ...locationFields] : group.fields;
  return { ...filters, ...Object.fromEntries(keys.map((key) => [key, defaultFilters[key]])) };
}

function getSummary(group, filters, types) {
  if (group.id === "location" && filters.areaToken) return "Área seleccionada";
  const label = filterGroupLabel(group, filters, types);
  return label === group.label ? "" : label;
}

function positionPanel(panel, sidebar) {
  const rect = sidebar.getBoundingClientRect();
  panel.style.setProperty("--filter-left", `${Math.min(rect.right + 12, window.innerWidth - panel.offsetWidth - 16)}px`);
  panel.style.setProperty("--filter-top", `${Math.max(96, Math.min(rect.top, window.innerHeight - panel.offsetHeight - 16))}px`);
}

function usePanelEvents(dialog, rail, active) {
  useLayoutEffect(() => {
    if (!active) return;
    const panel = dialog.current;
    const media = window.matchMedia(desktopQuery);
    const fit = () => { if (media.matches) positionPanel(panel, rail.current); };
    const close = () => panel.close();
    const outside = (event) => {
      if (media.matches && !panel.contains(event.target) && !rail.current.contains(event.target)) close();
    };
    const escape = (event) => {
      if (event.key === "Escape" && media.matches) close();
    };
    const resize = new ResizeObserver(fit);
    resize.observe(panel);
    resize.observe(rail.current);
    fit();
    window.addEventListener("scroll", fit, { passive: true });
    window.addEventListener("resize", fit);
    media.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
      media.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [active, dialog, rail]);
}

export default function MarketplaceFilters({ applied, onApply, onReset, onMap, agencies, propertyTypes, locations, availableFeatures }) {
  const dialog = useRef(null);
  const rail = useRef(null);
  const heading = useRef(null);
  const opener = useRef(null);
  const panelId = useId();
  const [group, setGroup] = useState(null);
  const [draft, setDraft] = useState(applied);
  const invalid = filterValidationError(draft);
  usePanelEvents(dialog, rail, Boolean(group));

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [group]);

  const close = () => dialog.current.close();
  const open = (item, event) => {
    if (dialog.current.open && group?.id === item.id) { close(); return; }
    opener.current = event.currentTarget;
    setDraft(applied);
    setGroup(item);
    if (dialog.current.open) return;
    if (window.matchMedia(desktopQuery).matches) dialog.current.show();
    else dialog.current.showModal();
  };
  const onClose = () => {
    if (dialog.current.open) return;
    setGroup(null);
    if (document.activeElement === document.body || dialog.current.contains(document.activeElement)) {
      opener.current?.focus({ preventScroll: true });
    }
  };
  const submit = (event) => {
    event.preventDefault();
    if (invalid) return;
    onApply(draft);
    close();
  };

  return <aside ref={rail} aria-label="Filtros de búsqueda"
    className="min-w-0 self-start rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-24 lg:z-30">
    <header className="hidden items-center gap-2 border-b border-slate-200 px-4 py-3 lg:flex">
      <SlidersHorizontal size={17} aria-hidden="true" className="text-red-700" />
      <h2 className="text-sm font-bold text-slate-900">Filtros</h2>
    </header>
    <div className="grid grid-cols-2 gap-1 p-2 lg:grid-cols-1" role="group" aria-label="Grupos de filtros">
      {filterGroups.map((item) => {
        const summary = getSummary(item, applied, propertyTypes);
        const active = countFilters(item.fields, applied) + Number(item.id === "location" && Boolean(applied.areaToken));
        return <button type="button" key={item.id} onClick={(event) => open(item, event)}
          aria-controls={panelId} aria-haspopup="dialog" aria-expanded={group?.id === item.id}
          className={`flex min-h-11 min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-bold lg:min-h-14 lg:text-sm ${focusRing} ${group?.id === item.id ? "border-red-100 bg-red-50 text-red-900" : "border-transparent text-slate-800 hover:bg-slate-50"}`}>
          <item.icon size={16} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block">{item.label}</span>
            {summary && <span title={summary} className="block truncate pt-0.5 text-xs font-medium text-slate-600">{summary}</span>}
          </span>
          {active > 0 && <span className="rounded-full bg-red-50 px-1.5 text-xs tabular-nums text-red-800">{active}</span>}
          <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-slate-500" />
        </button>;
      })}
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-1 border-t border-slate-200 px-2.5 py-2">
      <button type="button" onClick={() => { close(); onReset(); }}
        className={`min-h-9 rounded-md px-1.5 text-sm font-medium text-slate-700 underline underline-offset-4 ${focusRing}`}>
        Restablecer
      </button>
      <button type="button" onClick={() => { close(); onMap(); }}
        className={`${button} inline-flex items-center gap-1.5 border-slate-200 bg-white text-slate-900 hover:bg-slate-50`}>
        <MapPin size={15} aria-hidden="true" /> Ver en el mapa
      </button>
    </footer>

    <dialog id={panelId} ref={dialog} aria-labelledby={`${panelId}-title`} onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget && event.clientY < event.currentTarget.getBoundingClientRect().top) close(); }}
      className="fixed inset-x-0 bottom-0 top-auto z-40 m-0 max-h-[min(88dvh,44rem)] w-full max-w-none flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-[0_18px_45px_rgba(15,23,42,0.20)] open:flex backdrop:bg-slate-950/40 lg:bottom-auto lg:left-[var(--filter-left)] lg:right-auto lg:top-[var(--filter-top)] lg:max-h-[calc(100dvh-7rem)] lg:w-[33.75rem] lg:rounded-2xl">
      {group && <>
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-red-50 text-red-700"><group.icon size={19} aria-hidden="true" /></span>
          <h2 id={`${panelId}-title`} ref={heading} tabIndex={-1} className="grow text-lg font-bold outline-none">{group.label}</h2>
          <button type="button" onClick={close} aria-label="Cerrar panel"
            className={`grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 ${focusRing}`}><X size={20} aria-hidden="true" /></button>
        </header>
        <form onSubmit={submit} className="flex min-h-0 flex-col">
          <div key={group.id} className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
            <SearchFilterFields group={group.id} form={draft} setField={(key, value) => setDraft((prev) => updateFilter(prev, key, value))}
              agencies={agencies} propertyTypes={propertyTypes} locations={locations} 
              availableFeatures={availableFeatures} compact />
            {invalid && <p role="alert" className="mt-3 text-sm text-red-700">{invalid}</p>}
          </div>
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
            <button type="button" onClick={() => setDraft((prev) => resetGroup(prev, group))}
              className={`min-h-10 rounded-md px-1 text-sm text-slate-700 underline underline-offset-4 ${focusRing}`}>Limpiar grupo</button>
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={close} className={`${button} border-slate-200 bg-white hover:bg-slate-100`}>Cancelar</button>
              <button type="submit" disabled={invalid}
                className={`${button} border-transparent bg-red-700 font-bold text-white hover:bg-red-800 disabled:opacity-50`}>Aplicar filtros</button>
            </div>
          </footer>
        </form>
      </>}
    </dialog>
  </aside>;
}
