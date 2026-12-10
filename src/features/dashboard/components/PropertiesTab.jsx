import React, { useEffect, useState } from "react";
import { Search, Send } from "lucide-react";
import { draftIds, pruneSelection, toggleId } from "@/hooks/publishDrafts.helpers";
import PropertyRow from "./PropertyRow";
import PublishDraftsDialog from "./PublishDraftsDialog";

/** Barra de filtros de propiedades (búsqueda local aplicada con "Buscar"). */
function PropertyFilters({ localSearch, setLocalSearch, localOperation, setLocalOperation, localStatus, setLocalStatus, hasActiveFilters, onApply, onClear }) {
  return (
    <div className="bg-white p-4 md:p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-3 md:gap-4 items-end">
      <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        <div className="col-span-2 md:col-span-1 flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Buscar</label>
          <input
            type="text"
            placeholder="Buscar por título, ubicación..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 outline-none text-xs font-bold text-slate-700 bg-white"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Operación</label>
          <select
            value={localOperation}
            onChange={(e) => setLocalOperation(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 outline-none text-xs font-bold text-slate-700 bg-white cursor-pointer"
          >
            <option value="">Todas</option>
            <option value="sale">Venta</option>
            <option value="rent">Alquiler</option>
            <option value="temporary_rent">Temporario</option>
            <option value="development">Desarrollo</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Estado</label>
          <select
            value={localStatus}
            onChange={(e) => setLocalStatus(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 outline-none text-xs font-bold text-slate-700 bg-white cursor-pointer"
          >
            <option value="">Todos</option>
            <option value="published">Publicado</option>
            <option value="paused">Pausado</option>
            <option value="draft">Borrador</option>
            <option value="archived">Archivado</option>
          </select>
        </div>
      </div>
      <div className="flex gap-2 w-full md:w-auto">
        <button
          onClick={onApply}
          className="flex-1 md:flex-initial px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/10"
        >
          <Search className="w-3.5 h-3.5" />
          Buscar
        </button>
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="flex-1 md:flex-initial px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-xs transition-all active:scale-95"
          >
            Limpiar Filtros
          </button>
        )}
      </div>
    </div>
  );
}

/** Barra de selección de borradores: "Seleccionar todos" + "Publicar seleccionadas (N)". */
function DraftSelectionBar({ drafts, selected, onSelectAll, onClear, onPublish }) {
  if (drafts.length === 0) return null;
  const allSelected = selected.length === drafts.length;
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-emerald-900">
        <input
          type="checkbox"
          checked={allSelected}
          onChange={allSelected ? onClear : onSelectAll}
          className="h-5 w-5 accent-emerald-600"
        />
        {selected.length > 0
          ? `${selected.length} de ${drafts.length} borradores seleccionados`
          : `Seleccionar los ${drafts.length} borradores`}
      </label>
      <button
        type="button"
        onClick={onPublish}
        disabled={selected.length === 0}
        className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        <Send className="w-4 h-4" /> Publicar seleccionadas ({selected.length})
      </button>
    </div>
  );
}

/** Tab de propiedades publicadas (rol vendedor): filtros + filas con reducción de precio. */
export default function PropertiesTab({ properties, filters, rowProps }) {
  const hasAppliedFilters = filters.propSearch || filters.propOperation || filters.propStatus;
  const [selected, setSelected] = useState([]);
  const [publishIds, setPublishIds] = useState([]);
  const drafts = draftIds(properties);

  // Si la lista cambia (filtros, publicación), la selección solo conserva borradores visibles.
  useEffect(() => {
    setSelected((prev) => {
      const next = pruneSelection(prev, properties);
      return next.length === prev.length ? prev : next;
    });
  }, [properties]);

  return (
    <div className="space-y-6">
      <PropertyFilters
        localSearch={filters.localSearch}
        setLocalSearch={filters.setLocalSearch}
        localOperation={filters.localOperation}
        setLocalOperation={filters.setLocalOperation}
        localStatus={filters.localStatus}
        setLocalStatus={filters.setLocalStatus}
        hasActiveFilters={hasAppliedFilters}
        onApply={filters.onApply}
        onClear={filters.onClear}
      />

      <DraftSelectionBar
        drafts={drafts}
        selected={selected}
        onSelectAll={() => setSelected(drafts)}
        onClear={() => setSelected([])}
        onPublish={() => setPublishIds(selected)}
      />

      <div className="grid grid-cols-1 gap-4">
        {properties.length > 0 ? (
          properties.map((prop) => (
            <PropertyRow
              key={prop.id}
              prop={prop}
              expanded={rowProps.expandedId === prop.id}
              onToggleExpand={rowProps.onToggleExpand}
              onDelete={rowProps.onDelete}
              onAssignInfocoins={rowProps.onAssignInfocoins}
              onFeature={rowProps.onFeature}
              onToggleStatus={rowProps.onToggleStatus}
              reductionPercent={rowProps.reductionPercent}
              setReductionPercent={rowProps.setReductionPercent}
              reductionCustom={rowProps.reductionCustom}
              setReductionCustom={rowProps.setReductionCustom}
              reducingId={rowProps.reducingId}
              onReducePrice={rowProps.onReducePrice}
              selected={selected.includes(prop.id)}
              onSelect={(id) => setSelected((prev) => toggleId(prev, id))}
              onPublish={(id) => setPublishIds([id])}
            />
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
            <p className="text-slate-500">
              {hasAppliedFilters
                ? "No se encontraron propiedades con los filtros seleccionados."
                : "No tienes propiedades publicadas todavía."}
            </p>
          </div>
        )}
      </div>

      <PublishDraftsDialog
        ids={publishIds}
        onClose={() => setPublishIds([])}
        onDone={() => setSelected((prev) => prev.filter((id) => !publishIds.includes(id)))}
      />
    </div>
  );
}
