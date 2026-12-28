import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Map, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import TextPropertySearch from "../../search/components/TextPropertySearch";
import { searchViewUrl } from "../../search/search.helpers";
import TerritorySearch from "../../explore/components/TerritorySearch";
import { homeSearchKinds } from "../homeLocation.helpers";
import { cn } from "../../../lib/utils";

const TABS = ["Comprar", "Alquilar", "Temporario"];
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const secondary = `inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg text-sm font-bold text-slate-700 transition-colors hover:text-blue-700 disabled:opacity-60 ${focusRing}`;

/** Pestañas de operación; en modo IA se ocultan porque la operación va en la frase. */
function OperationTabs({ value, onChange }) {
  return (
    <div role="group" aria-label="Operación" className="flex min-w-0 flex-1 gap-1 sm:flex-none">
      {TABS.map((op) => (
        <button
          key={op}
          type="button"
          aria-pressed={value === op}
          onClick={() => onChange(op)}
          className={cn(
            "min-h-11 flex-1 rounded-lg px-3 text-sm font-bold transition-colors sm:flex-none sm:px-5",
            focusRing,
            value === op ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          {op}
        </button>
      ))}
    </div>
  );
}

/**
 * Caja de búsqueda del Home: operación, lugar, tipo y Buscar en una sola fila (en celular,
 * apilados). Recibe toda la API de `useHomeSearch` vía `s`.
 */
export default function HomeSearchBox({ s }) {
  const [aiOpen, setAiOpen] = useState(false);
  const navigate = useNavigate();
  const aiEnabled = import.meta.env.VITE_TEXT_SEARCH_ENABLED === "true";
  const waiting = s.catalogLoading && !s.selectedPlace;
  const ModeIcon = aiOpen ? SlidersHorizontal : Sparkles;

  return (
    <div className="home-search-card rounded-2xl bg-white p-3 text-left shadow-2xl sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {aiOpen
          ? <p className="px-1 text-sm font-bold text-slate-900">Buscar con IA</p>
          : <OperationTabs value={s.operation} onChange={s.setOperation} />}
        <div className="hidden items-center gap-1 sm:flex">
          {!aiOpen && (
            <button type="button" onClick={s.handleMapExplore} disabled={waiting} className={cn(secondary, "px-3 hover:bg-slate-50")}>
              <Map size={16} aria-hidden="true" className="text-blue-600" /> Buscar en el mapa
            </button>
          )}
          {aiEnabled && (
            <button type="button" aria-expanded={aiOpen} aria-controls="home-ai-search"
              onClick={() => setAiOpen((open) => !open)} className={cn(secondary, "px-3 hover:bg-slate-50")}>
              <ModeIcon size={16} aria-hidden="true" className="text-blue-600" />
              {aiOpen ? "Volver a los filtros" : "Buscar con IA"}
            </button>
          )}
        </div>
      </div>

      <form id="home-search-filters" hidden={aiOpen} onSubmit={s.handleSearch}>
        <div className="grid items-start gap-2.5 md:grid-cols-[minmax(0,1fr)_12rem_auto]">
          <div className="home-search-place relative z-20 min-w-0">
            <TerritorySearch indexedPlaces={s.catalog} kinds={homeSearchKinds} selected={s.selectedPlace}
              inputRef={s.inputRef} label="Ubicación" placeholder="¿Dónde? Ej. Yerba Buena"
              onTextChange={s.setInputValue} onPick={s.choosePlace} onClear={() => s.choosePlace(null)}
              catalogStatus={{ loading: s.catalogLoading, error: s.catalogError }} preserveDraft submitOnEnter />
            {s.locationHint && <p role="status" className="mt-1.5 text-xs text-rose-800">{s.locationHint}</p>}
          </div>

          <div className="relative">
            <select
              aria-label="Tipo de propiedad"
              value={s.propertyTypeId}
              onChange={(e) => s.setPropertyTypeId(e.target.value)}
              className="h-12 w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white pl-4 pr-10 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700 sm:text-sm"
            >
              <option value="">Todos los tipos</option>
              {(s.propertyTypeOptions ?? []).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-4 h-4 w-4 text-slate-500" aria-hidden="true" />
          </div>

          <button
            type="submit"
            disabled={waiting}
            className={cn("inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-8 text-base font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-60", focusRing)}
          >
            <Search size={18} aria-hidden="true" /> Buscar
          </button>
        </div>

        {/* En celular estas dos salidas van debajo de Buscar, al alcance del pulgar. */}
        <div className="mt-1 flex items-center justify-around gap-2 sm:hidden">
          <button type="button" onClick={s.handleMapExplore} disabled={waiting} className={cn(secondary, "px-2")}>
            <Map size={16} aria-hidden="true" className="text-blue-600" /> Ver en mapa
          </button>
          {aiEnabled && (
            <button type="button" onClick={() => setAiOpen(true)} className={cn(secondary, "px-2")}>
              <Sparkles size={16} aria-hidden="true" className="text-blue-600" /> Usar IA
            </button>
          )}
        </div>
      </form>

      {aiEnabled && (
        <div id="home-ai-search" hidden={!aiOpen}>
          {aiOpen && (
            <>
              <TextPropertySearch compact propertyTypes={s.propertyTypeOptions}
                onApply={(filters) => navigate(searchViewUrl("/search", filters))} />
              <button type="button" onClick={() => setAiOpen(false)}
                className={cn("mt-1 inline-flex min-h-11 items-center gap-2 px-1 text-sm font-bold text-slate-700 sm:hidden", focusRing)}>
                <SlidersHorizontal size={16} aria-hidden="true" className="text-blue-600" /> Volver a los filtros
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
