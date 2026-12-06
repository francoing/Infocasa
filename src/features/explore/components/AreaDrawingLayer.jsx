import { useEffect } from "react";
import { CircleMarker, Marker, Polygon, Polyline, useMap } from "react-leaflet";
import L from "leaflet";

const pointOf = ({ lat, lng }) => [lat, lng];
const areaStyle = { color: "#1d4ed8", fillColor: "#3b82f6", weight: 3, fillOpacity: 0.19, interactive: false };
const draftStyle = { ...areaStyle, color: "#0f766e", fillColor: "#14b8a6", dashArray: "6 4" };
const vertexIcon = L.divIcon({ className: "infocasa-area-vertex", iconSize: [24, 24], iconAnchor: [12, 12],
  html: '<span style="display:block;margin:5px;width:14px;height:14px;border:2px solid white;border-radius:50%;background:#0f766e;box-shadow:0 0 0 1px #0f766e"></span>' });

function useVertexDrawing(map, mode, onAdd) {
  useEffect(() => {
    if (mode !== "points") return;
    const container = map.getContainer();
    const zoomEnabled = map.doubleClickZoom.enabled();
    const add = (event) => {
      if (event.originalEvent?.detail > 1) return;
      onAdd(pointOf(event.latlng));
    };
    const key = (event) => {
      if (event.key === "Enter" && event.target === container) {
        event.preventDefault();
        onAdd(pointOf(map.getCenter()));
      }
    };
    map.closePopup();
    map.doubleClickZoom.disable();
    map.on("click", add);
    container.addEventListener("keydown", key);
    return () => {
      map.off("click", add);
      container.removeEventListener("keydown", key);
      if (zoomEnabled) map.doubleClickZoom.enable();
    };
  }, [map, mode, onAdd]);
}

function useFreehandDrawing(map, mode, onTrace) {
  useEffect(() => {
    if (mode !== "freehand") return;
    const container = map.getContainer();
    const dragEnabled = map.dragging.enabled();
    const touchEnabled = map.touchZoom.enabled();
    const previousTouchAction = container.style.touchAction;
    const trace = L.polyline([], draftStyle).addTo(map);
    let activePointer = null;
    let points = [];
    const sample = (event) => {
      const point = map.mouseEventToContainerPoint(event);
      if (!points.length || point.distanceTo(points.at(-1)) >= 3) {
        points.push(point);
        trace.addLatLng(map.containerPointToLatLng(point));
      }
    };
    const start = (event) => {
      if (activePointer !== null || event.button !== 0 || event.target.closest(".leaflet-control")) return;
      event.preventDefault();
      activePointer = event.pointerId;
      container.setPointerCapture(event.pointerId);
      points = [];
      trace.setLatLngs([]);
      sample(event);
    };
    const move = (event) => {
      if (event.pointerId === activePointer) sample(event);
    };
    const finish = (event) => {
      if (event.pointerId !== activePointer) return;
      if (event.type === "pointerup") sample(event);
      activePointer = null;
      if (event.type === "pointerup") {
        let tolerance = 2;
        let simplified = L.LineUtil.simplify(points, tolerance);
        while (simplified.length > 256) simplified = L.LineUtil.simplify(points, ++tolerance);
        onTrace(simplified.map((point) => pointOf(map.containerPointToLatLng(point))));
      }
      if (container.hasPointerCapture(event.pointerId)) container.releasePointerCapture(event.pointerId);
      trace.setLatLngs([]);
    };
    const listeners = { pointerdown: start, pointermove: move, pointerup: finish, pointercancel: finish, lostpointercapture: finish };
    map.closePopup();
    map.dragging.disable();
    map.touchZoom.disable();
    container.style.touchAction = "none";
    container.classList.add("cursor-crosshair");
    Object.entries(listeners).forEach(([name, handler]) => container.addEventListener(name, handler));
    return () => {
      Object.entries(listeners).forEach(([name, handler]) => container.removeEventListener(name, handler));
      if (activePointer !== null && container.hasPointerCapture(activePointer)) container.releasePointerCapture(activePointer);
      trace.remove();
      container.classList.remove("cursor-crosshair");
      container.style.touchAction = previousTouchAction;
      if (dragEnabled) map.dragging.enable();
      if (touchEnabled) map.touchZoom.enable();
    };
  }, [map, mode, onTrace]);
}

export default function AreaDrawingLayer({ active, draft, mode, onAdd, onTrace, onMove }) {
  const map = useMap();
  useVertexDrawing(map, mode, onAdd);
  useFreehandDrawing(map, mode, onTrace);

  return (
    <>
      {active.length > 2 && <Polygon positions={active} pathOptions={areaStyle} />}
      {draft.length > 2 && mode === "edit" && <Polygon positions={draft} pathOptions={draftStyle} />}
      {draft.length > 1 && mode === "points" && <Polyline positions={draft} pathOptions={draftStyle} />}
      {mode === "points" && draft.map((point, index) => (
        <CircleMarker key={index} center={point} radius={5} pathOptions={draftStyle} />
      ))}
      {mode === "edit" && draft.map((point, index) => (
        <Marker key={index} position={point} icon={vertexIcon} draggable title={`Vértice ${index + 1}`}
          eventHandlers={{ dragend: (event) => onMove(index, pointOf(event.target.getLatLng())) }} />
      ))}
    </>
  );
}
