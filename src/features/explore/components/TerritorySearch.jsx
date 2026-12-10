import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { MapPin, Search, X } from "lucide-react";
import { useNoaPlaceSearch } from "../../../hooks/useNoaCatalog";
import { findTerritory, indexTerritory, normalized } from "./noaTerritory.helpers";

function SearchStatus({ loading, error, empty }) {
  if (loading) return <p role="status" className="px-4 py-3 text-sm text-slate-600">Buscando lugares.</p>;
  if (error) return <p role="status" className="px-4 py-3 text-sm text-rose-800">Parte del catálogo no está disponible.</p>;
  return empty && <p role="status" className="px-4 py-3 text-sm text-slate-600">No encontramos ese lugar.</p>;
}

function revealOption(list, option) {
  if (!list || !option) return;
  const viewport = list.getBoundingClientRect();
  const item = option.getBoundingClientRect();
  if (item.top < viewport.top) list.scrollTop += item.top - viewport.top;
  else if (item.bottom > viewport.bottom) list.scrollTop += item.bottom - viewport.bottom;
}

function TerritoryResults({ id, results, active, pick, kinds, compact, listRef }) {
  const overflow = compact ? "truncate" : "";
  const inlineRows = compact ? "min-h-10 px-2.5 py-1" : "gap-2.5 px-3 py-2.5";
  return (
    <ul ref={listRef} id={id + "-results"} role="listbox" aria-label="Lugares encontrados"
      className={compact ? "max-h-28 overflow-y-auto overscroll-y-contain rounded-xl [scrollbar-width:thin]" : "max-h-64 overflow-y-auto rounded-xl"}>
      {results.map((place, i) => {
        return <li key={place.kind + "-" + place.id} id={id + "-" + i} role="option"
          aria-selected={i === active} onMouseDown={(event) => event.preventDefault()} onClick={() => pick(place)}
          className={["flex cursor-pointer items-start gap-2", inlineRows, i === active ? "bg-red-50" : "hover:bg-slate-50"].join(" ")}>
          <MapPin size={compact ? 14 : 16} aria-hidden="true" className="mt-0.5 shrink-0 text-red-700" />
          <div className="min-w-0 flex-1">
            <span className={["block text-sm font-semibold text-slate-900", overflow].join(" ")} title={place.name}>{place.name}</span>
            <span className={["block text-xs text-slate-600", overflow].join(" ")} title={place.description}>{place.description}</span>
          </div>
          {place.kind !== "province" && kinds?.length !== 1 &&
            <span className="shrink-0 text-xs text-slate-500">{place.label}</span>}
        </li>;
      })}
    </ul>
  );
}

export default function TerritorySearch({ manifest, disabled, selected, onPick, onClear, kinds, extraPlaces,
  indexedPlaces, inline = false, onTextChange, resolveOnBlur = false, selectionOnly = false,
  inputRef, catalogStatus, preserveDraft = false, submitOnEnter = false,
  compactResults = false, clearLabel = "Quitar lugar seleccionado",
  label = "Buscar un lugar en el mapa", placeholder = "Buscá un lugar" }) {
  const id = useId();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const listRef = useRef(null);
  const edited = useRef(false);
  const typed = text.trim().length >= 2;
  const catalogQuery = useNoaPlaceSearch(manifest, typed && !indexedPlaces);
  const { places } = catalogQuery;
  const { loading, error } = catalogStatus ?? catalogQuery;
  const catalog = useMemo(() => {
    const entries = indexedPlaces ?? indexTerritory(manifest?.provinces ?? [], places, extraPlaces);
    return kinds ? entries.filter((entry) => kinds.includes(entry.kind)) : entries;
  }, [manifest, places, extraPlaces, kinds, indexedPlaces]);
  const results = useMemo(() => findTerritory(catalog, text), [catalog, text]);
  const visible = open && typed && !disabled;
  const highlighted = results[index];
  useEffect(() => {
    if (compactResults && listRef.current) listRef.current.scrollTop = 0;
  }, [text, compactResults]);

  useEffect(() => {
    if (!visible || !highlighted) return;
    const option = document.getElementById(`${id}-${index}`);
    if (compactResults) revealOption(listRef.current, option);
    else option?.scrollIntoView({ block: "nearest" });
  }, [visible, highlighted, index, id, compactResults]);

  const close = () => { setOpen(false); setIndex(-1); };
  const pick = (place) => {
    edited.current = false;
    onPick(place);
    setText("");
    close();
  };
  const blur = (event) => {
    if (preserveDraft && event.relatedTarget?.closest('form') === event.currentTarget.form) return;
    if (resolveOnBlur && edited.current && typed) {
      const matches = catalog.filter((place) => place.searchName === normalized(text));
      if (matches.length === 1) {
        pick(matches[0]);
        return;
      }
    }
    edited.current = false;
    if (!preserveDraft && (onTextChange || selectionOnly)) setText("");
    close();
  };
  const keyDown = (event) => {
    if (event.key === "Escape" && visible) {
      event.preventDefault();
      event.stopPropagation();
      if (selectionOnly) setText("");
      close();
      return;
    }
    if (event.key === "Enter" && open && selectionOnly) event.preventDefault();
    if (!typed || !results.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setIndex((value) => value < 0 ? (step > 0 ? 0 : results.length - 1) : (value + step + results.length) % results.length);
    }
    if (event.key === "Enter" && visible && (!submitOnEnter || highlighted)) {
      event.preventDefault();
      pick(highlighted ?? results[0]);
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <div className="relative">
        <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-500" />
        <input ref={inputRef} id={id} role="combobox" aria-label={label} aria-autocomplete="list"
          aria-expanded={visible} aria-controls={visible ? `${id}-results` : undefined}
          aria-activedescendant={visible && highlighted ? `${id}-${index}` : undefined}
          autoComplete="off" disabled={disabled} placeholder={placeholder}
          value={open || text ? text : selected?.name ?? ""}
          maxLength={100}
          onChange={(event) => {
            edited.current = true;
            setText(event.target.value);
            onTextChange?.(event.target.value);
            setIndex(-1);
            setOpen(true);
          }}
          onFocus={(event) => {
            setText(text || selected?.name || "");
            setOpen(true);
            if (selectionOnly && selected) event.target.select();
          }}
          onBlur={blur} onKeyDown={keyDown}
          className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700 disabled:opacity-60" />
        {selected && <button type="button" onClick={() => { setText(""); close(); onClear(); }} disabled={disabled}
          aria-label={clearLabel} className="absolute right-1.5 top-1.5 rounded p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-red-700">
          <X size={16} aria-hidden="true" />
        </button>}
      </div>
      {visible && <div className={`mt-1 rounded-xl border border-slate-200 bg-white shadow-lg ${inline ? "" : "absolute inset-x-0 top-full z-30"}`}>
        <SearchStatus loading={loading} error={error} empty={!results.length} />
        <TerritoryResults id={id} results={results} active={index} pick={pick} kinds={kinds}
          compact={compactResults} listRef={listRef} />
      </div>}
      {selected?.description && <p className="mt-1.5 text-xs text-slate-600" role="status">{selected.description}</p>}
    </div>
  );
}
