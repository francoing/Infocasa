import React, { useMemo } from "react";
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
import "./explore-map.css";

const emptyList = [];

function drawnRing(entry) {
  return entry && !entry.territory && !entry.painting ? displayRing(entry.geometry) : emptyList;
}

function MapResultsFooter({ properties, markerCount, status, reset }) {
  const empty = !status.loading && !status.error && markerCount === 0;
  const emptyText = properties.length
    ? "Las propiedades encontradas no tienen una ubicación para mostrar en el mapa."
    : "No hay propiedades con estos filtros.";
  return <div className="flex shrink-0 flex-wrap justify-between gap-x-3 gap-y-1 border-t border-slate-200 px-3 py-2 text-xs text-slate-600 sm:px-5">
    <span role="status">{empty ? emptyText : `${markerCount} ubicaciones en el mapa`}</span>
    {empty && reset && <button type="button" onClick={reset}
      className="font-semibold text-blue-800 underline focus-visible:outline-blue-700">Restablecer búsqueda</button>}
    <span>Cartografía oficial · Georef, IGN e INDEC</span>
  </div>;
}

export default function ExploreMap({ properties, markerCount, focus, status, areaToken, listUrl, onAreaChange, onPropertyClick, onReset }) {
  const { area, save, paint: paintMutation } = useSearchArea(areaToken);
  const officialArea = area.data?.territory;
  const paintedArea = area.data?.painting;
  const active = useMemo(() => drawnRing(area.data), [area.data]);
  const { editor, add, trace, move, start, cancel, apply, edit, undo } = useMapAreaEditor({ save, active, onAreaChange });
  const unavailable = status.areaUnavailable || area.error?.code === "area_unavailable";
  const drawing = Boolean(editor.mode);
  const { catalog, selection, selectedPlace, province, target, focusRevision, territoryToken, selectZone, pickPlace, clearPlace }
    = useTerritorySelection({ focus, area: active, areaToken, officialArea, paintedArea, drawing });
  const paint = useLocalityPaint({
    catalog, selection, applied: paintedArea,
    mutation: paintMutation, onApply: onAreaChange,
  });
  const locked = drawing || Boolean(paint.ids);

  const clear = areaToken ? () => { cancel(); onAreaChange(""); } : null;
  const error = save.error?.errors?.geometry?.[0] ?? save.error?.message;
  return (
    <div className={`explore-map-panel min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${paint.ids ? "territory-paint-open" : ""}`}>
      <TerritoryControls catalog={catalog} selection={selection} disabled={locked}
        selectedPlace={selectedPlace} onPickPlace={pickPlace}
        onClearPlace={clearPlace}
        onSelect={selectZone}
        extraControls={paint.ids && <LocalityPaintControls paint={paint} features={paint.features} />}>
        {!paint.ids && <AreaControls area={!unavailable && area.data?.geometry} editor={editor} onStart={start} onCancel={cancel}
          onEdit={active.length ? edit : null} onUndo={undo} listUrl={listUrl}
          onApply={apply} onClear={clear} saving={save.isPending} error={error}
          paintButton={paint.available && <LocalityPaintButton onClick={paint.start} editing={paint.editing} />} />}
      </TerritoryControls>
      {unavailable && <p role="alert" className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-950">
        El área ya no está disponible. Dibujá otra o quitá el filtro.
      </p>}
      {status.error && !unavailable && <p role="alert" className="bg-rose-50 px-5 py-3 text-sm text-rose-800">
        Hubo un error al cargar las propiedades.
      </p>}
      <ProvinceMap properties={selection.province ? properties : emptyList} onPropertyClick={onPropertyClick} explore>
        <TerritoryLayers catalog={catalog} selection={selection} target={target} drawing={drawing}
          onSelect={selectZone} onPickPlace={pickPlace} focusRevision={focusRevision} paint={paint}
          officialArea={territoryToken === areaToken ? null : area.data} />
        <AreaDrawingLayer active={unavailable ? emptyList : active} draft={editor.points} mode={editor.mode}
          onAdd={add} onTrace={trace} onMove={move} />
      </ProvinceMap>
      {!locked && <TerritoryTrail catalog={catalog} selection={selection} province={province}
        selectedPlace={selectedPlace} onSelect={selectZone} officialArea={officialArea} paintedArea={paintedArea}
        territoryToken={territoryToken} areaToken={areaToken} onApply={onAreaChange} />}
      <MapResultsFooter properties={properties} markerCount={markerCount} status={status}
        reset={locked || areaToken ? null : onReset} />
    </div>
  );
}
