import React, { useMemo, useState } from "react";
import { ChevronDown, List, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import ProvinceMap from "../../home/components/ProvinceMap";
import { useSearchArea } from "../../../hooks/useSearchArea";
import AreaControls from "./AreaControls";
import AreaDrawingLayer from "./AreaDrawingLayer";
import TerritoryControls, { TerritoryTrail } from "./TerritoryControls";
import TerritoryLayers from "./TerritoryLayers";
import { displayRing } from "./noaTerritory.helpers";
import { useTerritorySelection } from "./useTerritorySelection";
import { useMapAreaEditor } from "./useMapAreaEditor";
import { useLocalityPaint } from "./useLocalityPaint";
import { LocalityPaintButton, LocalityPaintControls } from "./LocalityPaintControls";
import { visibleMapProperties } from "./visibleMapProperties";
import { useMapResultCount } from "./useMapResultCount";
import "./explore-map.css";

const emptyList = [];


function drawnRing(entry) {
  return entry && !entry.territory && !entry.painting ? displayRing(entry.geometry) : emptyList;
}

function MapResultsFooter({ count, message, reset }) {
  return <div className="min-w-0 text-xs text-slate-600">
    <p role="status">{message ?? <>
      <strong className="text-base font-extrabold tabular-nums text-slate-900">{count?.toLocaleString("es-AR")}</strong>{" "}
      {count === 1 ? "propiedad en la zona" : "propiedades en la zona"}
    </>}</p>
    {count === 0 && !message && reset && <button type="button" onClick={reset}
      className="mt-1 text-left font-semibold text-red-800 underline focus-visible:outline-red-700">Restablecer búsqueda</button>}
  </div>;
}

function MapNotices({ unavailable, error }) {
  if (unavailable) return <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
    El área ya no está disponible. Dibujá otra o quitá el filtro.
  </p>;
  if (error) return <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
    Hubo un error al cargar las propiedades.
  </p>;
  return null;
}

const stageClass = (painting, mode) => [
  "explore-map-stage relative isolate min-w-0 overflow-hidden bg-slate-50",
  painting ? "territory-paint-open" : "",
  mode === "points" || mode === "freehand" ? "territory-draw-open" : "",
].join(" ");

function ExploreMapHeader({ listUrl, expanded, onToggle }) {
  return (
    <header className="explore-map-head bg-white px-3 py-2.5 text-slate-900 shadow-[inset_0_-1px_0_#e2e8f0] sm:px-4 lg:py-3.5">
      <p className="hidden text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-blue-800 lg:block">Búsqueda por mapa</p>
      <div className="flex items-center justify-between gap-2 lg:block">
        <h1 className="text-lg font-extrabold leading-tight tracking-tight lg:mb-2.5 lg:mt-1 lg:text-2xl">Explorá el mapa</h1>
        <nav aria-label="Vista de propiedades" className="inline-flex gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold">
          <span aria-current="page" className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-white px-2.5 text-blue-800 shadow-sm lg:min-h-9">
            <MapPin size={14} aria-hidden="true" /> Mapa
          </span>
          <Link to={listUrl} className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 text-slate-700 hover:bg-white hover:text-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-700 lg:min-h-9">
            <List size={15} aria-hidden="true" /> Listado
          </Link>
        </nav>
      </div>
      <button type="button" onClick={onToggle} aria-expanded={expanded}
        className="explore-map-toggle mt-2 flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 lg:hidden">
        {expanded ? "Ocultar zonas y accesos rápidos" : "Zonas y accesos rápidos"}
        <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
    </header>
  );
}

export default function ExploreMap({ properties, focus, status, areaToken, listUrl, filterProvince, directLocationSearch, renderFilters, onAreaChange, onPropertyClick, onReset }) {
  const { area, save, paint: paintMutation } = useSearchArea(areaToken);
  const officialArea = area.data?.territory;
  const paintedArea = area.data?.painting;
  const active = useMemo(() => drawnRing(area.data), [area.data]);
  const { editor, add, trace, move, start, cancel, apply, edit, undo } = useMapAreaEditor({ save, active, onAreaChange });
  const unavailable = status.areaUnavailable || area.error?.code === "area_unavailable";
  const drawing = Boolean(editor.mode);
  const { catalog, selection, selectedPlace, province, target, focusRevision, territoryToken, selectZone, pickPlace, clearPlace }
    = useTerritorySelection({ focus, area: active, areaToken, officialArea, paintedArea, drawing, filterProvince });
  const paint = useLocalityPaint({
    catalog, selection, applied: paintedArea,
    mutation: paintMutation, onApply: onAreaChange,
  });
  const locked = drawing || Boolean(paint.ids);
  const hasAppliedArea = !unavailable && Boolean(area.data?.geometry);
  const boundaries = catalog.boundaries.data;
  const mapProperties = useMemo(
    () => visibleMapProperties(properties, { selection, boundaries, hasAppliedArea, directLocationSearch }),
    [properties, selection, boundaries, hasAppliedArea, directLocationSearch]
  );

  const { count, countMessage } = useMapResultCount({ properties, mapProperties, selection, catalog,
    areaToken, areaPending: area.isPending, hasAppliedArea, directLocationSearch, status, unavailable });

  // Celular: zonas y accesos rápidos plegados para que el mapa ocupe la pantalla.
  const [expanded, setExpanded] = useState(false);
  const clear = areaToken ? () => { cancel(); onAreaChange(""); } : null;
  const error = save.error?.errors?.geometry?.[0] ?? save.error?.message;
  return (
    <section aria-label="Explorar mapa" className="explore-map-layout">
      <div className={`explore-map-search min-w-0 ${expanded ? "is-expanded" : ""}`}>
        <div className="explore-map-panel min-w-0 bg-slate-50">
          <ExploreMapHeader listUrl={listUrl} expanded={expanded} onToggle={() => setExpanded((v) => !v)} />
          <div className="explore-map-collapsible">
            <TerritoryControls catalog={catalog} selection={selection} disabled={locked}
              selectedPlace={selectedPlace} onPickPlace={pickPlace} onClearPlace={clearPlace} onSelect={selectZone}
              extraControls={paint.ids && <LocalityPaintControls paint={paint} features={paint.features} />}>
              {!locked && paint.available && <LocalityPaintButton onClick={paint.start} editing={paint.editing} />}
            </TerritoryControls>
          </div>
          {renderFilters({
            trail: !locked && <TerritoryTrail catalog={catalog} selection={selection} province={province}
              selectedPlace={selectedPlace} onSelect={selectZone} officialArea={officialArea} paintedArea={paintedArea}
              territoryToken={territoryToken} areaToken={areaToken} onApply={onAreaChange} />,
            summary: <MapResultsFooter count={count} message={countMessage}
              reset={locked || areaToken ? null : onReset} />,
          })}
        </div>
        <MapNotices unavailable={unavailable} error={status.error} />
        <p className="explore-map-credit px-3 py-2 text-[0.68rem] text-slate-500 sm:px-4">Cartografía oficial · Georef, IGN e INDEC</p>
      </div>
      <div role="region" aria-label="Mapa de propiedades" className={stageClass(paint.ids, editor.mode)}>
        {!paint.ids && <div className="pointer-events-none absolute left-2 right-16 top-2 z-10 flex justify-start sm:left-3 sm:top-3">
          <AreaControls area={!unavailable && area.data?.geometry} editor={editor} onStart={start} onCancel={cancel}
            onEdit={active.length ? edit : null} onUndo={undo} listUrl={listUrl}
            onApply={apply} onClear={clear} saving={save.isPending} error={error} />
        </div>}
        <ProvinceMap properties={mapProperties} onPropertyClick={onPropertyClick} explore>
          <TerritoryLayers catalog={catalog} selection={selection} target={target} drawing={drawing}
            onSelect={selectZone} onPickPlace={pickPlace} focusRevision={focusRevision} paint={paint}
            officialArea={territoryToken === areaToken ? null : area.data} />
          <AreaDrawingLayer active={unavailable ? emptyList : active} draft={editor.points} mode={editor.mode}
            onAdd={add} onTrace={trace} onMove={move} />
        </ProvinceMap>
      </div>
    </section>
  );
}
