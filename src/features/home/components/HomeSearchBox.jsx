import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import TextPropertySearch from "../../search/components/TextPropertySearch";
import { searchViewUrl } from "../../search/search.helpers";
import { motion } from "framer-motion";
import TerritorySearch from "../../explore/components/TerritorySearch";
import { homeSearchKinds } from "../homeLocation.helpers";
import { ChevronDown, SlidersHorizontal, Sparkles } from "lucide-react";

const TABS = ["Comprar", "Alquilar", "Temporario"];
const searchModes = [
  { ai: false, label: "Por filtros", icon: SlidersHorizontal, panel: "home-search-filters" },
  { ai: true, label: "Buscar con IA", icon: Sparkles, panel: "home-ai-search" },
];

/** Caja de búsqueda del hero. Recibe toda la API de `useHomeSearch` vía `s`. */
export default function HomeSearchBox({ s }) {
  const [aiOpen, setAiOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
      className="home-search-card bg-white p-3.5 sm:p-4 rounded-3xl border-t-4 border-[#ffda31] shadow-2xl relative text-left"
    >
      {import.meta.env.VITE_TEXT_SEARCH_ENABLED === "true" && (
        <div role="group" aria-label="Modo de búsqueda" className="home-search-modes mb-3 grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
          {searchModes.map(({ ai, label, icon: Icon, panel }) => (
            <button type="button" key={panel} aria-pressed={aiOpen === ai} aria-controls={panel}
              onClick={() => setAiOpen(ai)}
              className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-center text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${aiOpen === ai ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200" : "text-slate-600 hover:bg-white/70 hover:text-slate-900"}`}>
              <Icon size={16} aria-hidden="true" className="shrink-0" />{label}
            </button>
          ))}
        </div>
      )}
      <form id="home-search-filters" hidden={aiOpen} onSubmit={s.handleSearch} className="home-search-form space-y-2.5">
        {/* Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-full">
          {TABS.map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => s.setOperation(op)}
              className={`flex-1 text-center py-2 rounded-full font-bold text-sm transition-all duration-300 ${s.operation === op ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
            >
              {op}
            </button>
          ))}
        </div>

        <div className="relative z-20 space-y-1.5">
          <span className="block text-xs font-black uppercase tracking-widest text-blue-600">Ubicación</span>
          <TerritorySearch indexedPlaces={s.catalog} kinds={homeSearchKinds} selected={s.selectedPlace}
            inputRef={s.inputRef} label="Ubicación" placeholder="Ej. Barrio Norte, Tucumán"
            onTextChange={s.setInputValue} onPick={s.choosePlace} onClear={() => s.choosePlace(null)}
            catalogStatus={{ loading: s.catalogLoading, error: s.catalogError }} preserveDraft submitOnEnter inline compactResults />
          {s.locationHint && <p role="status" className="text-xs text-rose-800">{s.locationHint}</p>}
        </div>

        {/* Tipo */}
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-widest font-black text-blue-600 block">Tipo</label>
          <div className="relative">
            <select
              value={s.propertyTypeId}
              onChange={(e) => s.setPropertyTypeId(e.target.value)}
              className="w-full appearance-none px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all pr-10 cursor-pointer shadow-sm outline-none"
            >
              <option value="">Todos</option>
              {s.propertyTypeOptions.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={s.handleMapExplore}
            disabled={s.catalogLoading && !s.selectedPlace}
            className="min-h-11 w-full px-2 py-2 bg-slate-900 text-white rounded-xl font-extrabold text-xs uppercase tracking-wide sm:text-sm hover:bg-slate-800 transition-all active:scale-[0.98] disabled:opacity-60 shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2"
          >
            Buscar en Mapa
          </button>
          <button
            type="submit"
            disabled={s.catalogLoading && !s.selectedPlace}
            className="min-h-11 w-full px-2 py-2 bg-blue-600 text-white rounded-xl font-extrabold text-xs uppercase tracking-wide sm:text-sm hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-60 shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
          >
            Buscar
          </button>
        </div>
      </form>
      {import.meta.env.VITE_TEXT_SEARCH_ENABLED === "true" && (
        <div id="home-ai-search" hidden={!aiOpen}>
          {aiOpen && <TextPropertySearch compact propertyTypes={s.propertyTypeOptions}
            onApply={(filters) => navigate(searchViewUrl("/search", filters))} />}
        </div>
      )}
    </motion.div>
  );
}
