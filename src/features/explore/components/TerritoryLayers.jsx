import { useEffect, useRef } from "react";
import { GeoJSON, Pane, useMap } from "react-leaflet";
import L from "leaflet";
import { localityFeatures } from "./noaTerritory.helpers";

const boundaryStyle = { color: "#475569", weight: 1.5, opacity: 0.65, fillColor: "#94a3b8", fillOpacity: 0.04, interactive: false };
const regionStyle = { ...boundaryStyle, weight: 1.75, fillColor: "#e9e4d8", fillOpacity: 0.015 };
const accent = "var(--territory-accent)";
const selectedStyle = { ...boundaryStyle, color: accent, weight: 2.4, opacity: 1, fillColor: accent, fillOpacity: 0.055 };
const parentProvinceStyle = { ...selectedStyle, weight: 2, fillOpacity: 0 };
const localityStyle = { ...boundaryStyle, color: "#946629", weight: 1.3, opacity: 0.9, fillColor: "#ffda31", fillOpacity: 0.055 };
const paintedStyle = { ...selectedStyle, weight: 2.5, fillOpacity: 0.20 };
const selectablePath = { interactive: true, bubblingMouseEvents: false, className: "territory-zone" };

function bindZoneName(feature, layer, permanent = false) {
  const name = document.createElement("span");
  name.textContent = feature.properties.name;
  layer.bindTooltip(name, permanent ? { permanent: true, direction: "center", className: "territory-label" } : { sticky: true });
}

function TerritoryView({ target, focusRevision }) {
  const map = useMap();
  const positioned = useRef(false);
  const [west, south, east, north] = target?.bounds ?? [];
  const [longitude, latitude] = target?.point ?? [];
  const maxZoom = target?.maxZoom ?? 14;

  useEffect(() => {
    if (west == null && longitude == null) return;
    const animate = positioned.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    positioned.current = true;
    map.stop();
    const motion = { animate, duration: 0.75 };
    if (west != null) {
      const bounds = [[south, west], [north, east]];
      const options = { ...motion, padding: [24, 24], maxZoom };
      if (animate) map.flyToBounds(bounds, options);
      else map.fitBounds(bounds, options);
    } else if (animate) {
      map.flyTo([latitude, longitude], 13, motion);
    } else {
      map.setView([latitude, longitude], 13, motion);
    }
  }, [map, west, south, east, north, longitude, latitude, maxZoom, focusRevision]);
  return null;
}

const focusedTerritory = (selection, manualFocus, area) => selection.filterFocus && !area.length && manualFocus
  ? { bounds: manualFocus.bbox, point: [manualFocus.lng, manualFocus.lat], maxZoom: 17 } : null;

export function mapTarget({ provinces, province, selection, boundaries, places, manualFocus, area, selectedPlace, officialArea, paintedArea }) {
  if (selection.paintedFocus && paintedArea?.bounds) return { bounds: paintedArea.bounds, maxZoom: 16 };
  const detailId = selection.locality;
  const chosenId = detailId || selection.department;
  const place = selectedPlace?.id === chosenId ? selectedPlace : places.find((candidate) => candidate.id === chosenId);
  if (detailId && place?.bounds) return { bounds: place.bounds, maxZoom: 17 };
  const feature = boundaries?.features?.find((candidate) => candidate.properties.id === chosenId);
  const bounds = feature && L.geoJSON(feature).getBounds();
  if (bounds?.isValid()) return { bounds: [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()] };
  if (place?.point) return { point: place.point };
  const filtered = focusedTerritory(selection, manualFocus, area);
  if (filtered) return filtered;
  if (province) return { bounds: province.bounds };
  if (!selection.overview && officialArea) return { bounds: officialArea.bounds, maxZoom: 17 };
  if (!selection.overview && area.length) {
    const box = L.latLngBounds(area);
    return { bounds: [box.getWest(), box.getSouth(), box.getEast(), box.getNorth()] };
  }
  if (!selection.overview && manualFocus) return { bounds: manualFocus.bbox, point: [manualFocus.lng, manualFocus.lat] };
  if (!provinces?.length) return null;
  const extent = provinces.map((p) => p.bounds);
  return { bounds: [Math.min(...extent.map((b) => b[0])), Math.min(...extent.map((b) => b[1])),
    Math.max(...extent.map((b) => b[2])), Math.max(...extent.map((b) => b[3]))] };
}

function DetailLayers({ catalog, selection, drawing, onPickPlace, paint }) {
  const map = useMap();
  const painting = Boolean(paint.ids);
  useEffect(() => {
    if (painting) map.closePopup();
  }, [map, painting]);
  const { province, department, locality, layer } = selection;
  const localities = painting ? paint.features : localityFeatures(catalog, selection);
  const events = drawing ? undefined : { click: ({ layer: clicked }) => onPickPlace(clicked.feature.properties) };
  const interaction = drawing ? {} : selectablePath;
  const tip = drawing ? undefined : bindZoneName;
  const paintEvents = {
    click: ({ layer: clicked }) => {
      paint.toggle(clicked.feature.properties.id);
    },
  };

  return <>
    <Pane name="territory-localities" style={{ zIndex: 392 }}>
      {localities.length > 0 && <GeoJSON smoothFactor={0.25} key={`${province}-${department}-${locality}-${layer}-${drawing}-${painting}`}
        data={localities} style={({ properties }) => ({
          ...(painting ? (paint.ids.has(properties.id) ? paintedStyle : localityStyle)
            : properties.id === locality ? selectedStyle : localityStyle),
          ...interaction,
        })} onEachFeature={tip} eventHandlers={painting ? paintEvents : events} />}
    </Pane>
  </>;
}

export default function TerritoryLayers({ catalog, selection, target, drawing, onSelect, onPickPlace, focusRevision, officialArea, paint }) {
  const layer = catalog.boundaries.data;
  const highlighted = selection.department;
  const locked = drawing || Boolean(paint.ids);
  const interaction = locked ? {} : selectablePath;
  const zoneEvents = (key) => locked ? undefined : {
    click: ({ layer: clicked }) => onSelect(key, clicked.feature.properties.id, true),
  };
  return (
    <>
      <TerritoryView target={target} focusRevision={focusRevision} />
      <Pane name="territory-provinces" style={{ zIndex: 380 }}>
        {catalog.provinces.data && <GeoJSON smoothFactor={0.25} key={`${locked}-${Boolean(selection.province)}`} data={catalog.provinces.data}
          style={(feature) => ({
            ...(feature.properties.id === selection.province
              ? (highlighted || selection.locality ? parentProvinceStyle : selectedStyle)
              : regionStyle),
            ...interaction,
          })}
          onEachFeature={locked ? undefined : bindZoneName}
          eventHandlers={zoneEvents("province")} />}
      </Pane>
      <Pane name="territory-boundaries" style={{ zIndex: 390 }}>
        {layer && <GeoJSON smoothFactor={0.25} key={`${selection.province}-${selection.layer}-${locked}`} data={layer}
          style={(feature) => ({ ...(feature.properties.id === highlighted ? parentProvinceStyle : boundaryStyle), ...interaction })}
          onEachFeature={locked ? undefined : bindZoneName}
          eventHandlers={zoneEvents("department")} />}
      </Pane>
      <DetailLayers catalog={catalog} selection={selection} drawing={drawing} onPickPlace={onPickPlace}
        paint={paint} />
      {(officialArea?.territory || officialArea?.painting) && !paint.ids && <Pane name="territory-applied" style={{ zIndex: 395 }}>
        <GeoJSON smoothFactor={0.25} key={officialArea.token} data={officialArea.geometry}
          style={officialArea.painting ? paintedStyle : { ...selectedStyle, fillOpacity: 0, dashArray: "5 4", interactive: false }} />
      </Pane>}
    </>
  );
}
