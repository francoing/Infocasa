import React, { useId, useState } from "react";
import { ChevronDown, ChevronRight, Layers, Search } from "lucide-react";
import { placeOptions } from "./noaTerritory.helpers";
import TerritorySearch from "./TerritorySearch";

function TerritorySelect({ label, value, onChange, options, empty, disabled, optionLabel }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-slate-700">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled}
        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-normal text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 disabled:bg-slate-100 disabled:text-slate-500">
        <option value="">{empty}</option>
        {options.map((place) => <option key={place.id} value={place.id}>{optionLabel ? optionLabel(place) : place.name}</option>)}
      </select>
    </div>
  );
}

const mapKinds = ["province", "department", "locality"];
const ordered = (places) => [...places].sort((a, b) => a.name.localeCompare(b.name, "es-AR"));

function trailName(key, id, catalog, selectedPlace) {
  if (selectedPlace?.id === id) return selectedPlace.name;
  return catalog.places.data?.find((place) => place.kind === key && place.id === id)?.name
    ?? catalog.boundaries.data?.features.find(({ properties }) => properties.id === id)?.properties.name;
}

function PaintedAreaStatus({ area }) {
  const [count, singular, plural] = area.localities
    ? [area.localities.length, "localidad coloreada", "localidades coloreadas"]
    : [area.neighborhoods.length, "barrio pintado", "barrios pintados"];
  return <p className="text-xs font-medium text-blue-800">Área activa · {count} {count === 1 ? singular : plural}</p>;
}

export function TerritoryTrail({ catalog, selection, province, selectedPlace, onSelect, onApply, officialArea, paintedArea, territoryToken, areaToken }) {
  const items = [
    ["overview", "", "Todas las provincias"],
    ["province", province?.id, province?.name],
    ...["department", "locality"].map((key) => [
      key, selection[key], selection[key] && trailName(key, selection[key], catalog, selectedPlace),
    ]),
  ].filter(([, , name]) => name)
    .filter(([, , name], index, trail) => name !== trail[index + 1]?.[2]);
  const locality = catalog.places.data?.find((place) => place.id === selection.locality);
  const detailHint = locality && !locality.bounds ? "Localidad sin contorno publicado" : "";

  return <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5">
    <div className="min-w-0 grow basis-full sm:basis-0">
      {province ? <nav aria-label="Zona del mapa" className="flex flex-wrap items-center gap-x-1.5 text-xs text-slate-600">
        {items.map(([key, id, name], index) => <React.Fragment key={key}>
          {index > 0 && <ChevronRight aria-hidden="true" size={12} className="text-slate-400" />}
          {index === items.length - 1
            ? <span aria-current="location" aria-live="polite" className="font-semibold text-slate-900">{name}</span>
            : <button type="button" onClick={() => onSelect(key, id, true)}
              className="min-h-7 text-left font-semibold text-blue-800 hover:underline focus-visible:outline-blue-700">{name}</button>}
        </React.Fragment>)}
      </nav> : <p className="text-xs text-slate-600">Seleccioná una provincia en el mapa para acercarte.</p>}
      {detailHint && <p className="text-xs text-slate-500">{detailHint}</p>}
      {officialArea && <p className="text-xs font-medium text-blue-800">Área activa · {officialArea.name}</p>}
      {paintedArea && <PaintedAreaStatus area={paintedArea} />}
    </div>
    {territoryToken && territoryToken !== areaToken && <button type="button" onClick={() => onApply(territoryToken)}
      className="inline-flex min-h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:w-auto">
      <Search size={14} aria-hidden="true" /> Buscar propiedades en esta zona
    </button>}
  </div>;
}

export default function TerritoryControls({ catalog, selection, onSelect, disabled, selectedPlace, onPickPlace, onClearPlace, children, extraControls }) {
  const [showLayers, setShowLayers] = useState(false);
  const controlsId = useId();
  const { province, department, locality } = selection;
  const { departments, localities } = placeOptions(catalog.places.data ?? [], department);
  const departmentNames = new Map(departments.map((place) => [place.id, place.name]));
  const localityLabel = (place) => departmentNames.has(place.department)
    ? `${place.name} · ${departmentNames.get(place.department)}` : place.name;
  const pending = disabled || !province || catalog.places.isPending;
  const provinces = ordered(catalog.manifest.data?.provinces ?? []);
  const failed = [catalog.manifest, catalog.provinces, catalog.places, catalog.boundaries, catalog.localities]
    .filter((query) => query.isError && query.isEnabled !== false);
  const retrying = failed.some((query) => query.isFetching);

  return (
    <div className="relative z-10 space-y-3 px-3 py-3 sm:px-4 sm:py-4">
      <div className="flex flex-col gap-2.5">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <TerritorySearch kinds={mapKinds} manifest={catalog.manifest.data} disabled={disabled || catalog.manifest.isError}
            selected={selectedPlace} onPick={onPickPlace} onClear={onClearPlace} placeholder="Buscá un lugar" />
          <button type="button" onClick={() => setShowLayers((previous) => !previous)} disabled={disabled}
            aria-expanded={showLayers} aria-controls={controlsId}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-200 focus-visible:outline-red-700 disabled:opacity-60 sm:px-3">
            <Layers size={16} aria-hidden="true" /> Capas<span className="hidden sm:inline"> y zonas</span>
            <ChevronDown size={14} aria-hidden="true" className={showLayers ? "rotate-180" : ""} />
          </button>
        </div>
        {children && <div className="border-t border-slate-200 pt-2.5">
          {children}
        </div>}
      </div>
      {extraControls}
      <div id={controlsId} hidden={!showLayers} className={showLayers ? "explore-map-layers grid grid-cols-2 gap-2.5" : ""}>
        <TerritorySelect label="Provincia" value={province} onChange={(value) => onSelect("province", value)}
          options={provinces} empty="Todas las provincias" disabled={disabled || !provinces.length} />
        <TerritorySelect label="Departamento" value={department} onChange={(value) => onSelect("department", value)}
          options={ordered(departments)} empty="Todos" disabled={pending} />
        <TerritorySelect label="Localidad" value={locality} onChange={(value) => onSelect("locality", value)}
          options={ordered(localities)} empty="Todas" disabled={pending} optionLabel={localityLabel} />
      </div>
      {failed.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-rose-800">
          <p role="status">{retrying ? "Reintentando la carga territorial…" : "Parte del catálogo territorial no se pudo cargar."}</p>
          <button type="button" disabled={retrying} className="min-h-7 font-semibold underline disabled:opacity-60"
            onClick={() => failed.forEach((query) => void query.refetch())}>Reintentar</button>
        </div>
      )}
    </div>
  );
}
