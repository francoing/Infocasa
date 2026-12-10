import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";          // extiende L con markerClusterGroup
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import ProvinceBoundaries from "./ProvinceBoundaries";
import { markerIcon, approxIcon, clusterIcon, exploreMarkerIcon, exploreApproxIcon, makeExploreClusterIcon, buildPopupHtml, POPUP_STYLES } from "./provinceMap.helpers";

// Las seis provincias entran en el mapa móvil a este zoom, con espacio para sus bordes.
const EXPLORE_MIN_ZOOM = 5;
const maxLatitude = L.Projection.SphericalMercator.MAX_LATITUDE;
const worldBounds = L.latLngBounds([-maxLatitude, -180], [maxLatitude, 180]);

/* ================================================================
   COMPONENTE DE CLUSTERING — wrapper para MarkerClusterGroup
   ================================================================ */

function MarkerCluster({ markers, compact }) {
  const map = useMap();
  const clusterRef = useRef(null);
  const [ready, setReady] = useState(false);

  // Inicializar el cluster group una sola vez
  useEffect(() => {
    if (!map || clusterRef.current) return;

    const mcg = L.markerClusterGroup({
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        if (compact) return makeExploreClusterIcon(count);
        const el = clusterIcon.options.html.replace(
          "</div>",
          `${count > 99 ? "99+" : count}</div>`
        );
        return L.divIcon({
          className: "",
          html: el,
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });
      },
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      disableClusteringAtZoom: 14,
    });

    clusterRef.current = mcg;
    map.addLayer(mcg);
    setReady(true);

    return () => {
      if (clusterRef.current) {
        map.removeLayer(clusterRef.current);
        clusterRef.current = null;
      }
    };
  }, [map, compact]);

  // Actualizar markers cuando cambien (y el cluster ya esté listo)
  useEffect(() => {
    if (!ready || !clusterRef.current) return;

    const mcg = clusterRef.current;
    mcg.clearLayers();

    const leafletMarkers = markers
      .filter((m) => m.position)
      .map((m) => {
        const lMarker = L.marker(m.position, { icon: compact ? exploreMarkerIcon : markerIcon, title: m.title, alt: m.title });
        if (m.popup) {
          lMarker.bindPopup(m.popup, {
            className: "custom-popup",
            closeButton: false,
            maxWidth: 240,
            minWidth: 200,
          });
        }
        return lMarker;
      });

    if (leafletMarkers.length > 0) {
      mcg.addLayers(leafletMarkers);
    }
  }, [markers, ready, compact]);

  return null;
}

// Encuadre del mapa: si viene `focus` (zona buscada en el autocomplete del home) hace
// zoom a su bbox/centro; si no, ajusta a todos los markers. El focus tiene prioridad
// para que el mapa quede en la búsqueda y no en todo el país.
function MapView({ items, focus }) {
  const map = useMap();

  useEffect(() => {
    if (focus && Array.isArray(focus.bbox) && focus.bbox.length === 4) {
      const [minLon, minLat, maxLon, maxLat] = focus.bbox;
      map.fitBounds([[minLat, minLon], [maxLat, maxLon]], { padding: [40, 40], maxZoom: 14 });
    } else if (focus && focus.lat != null && focus.lng != null) {
      map.setView([focus.lat, focus.lng], 13);
    } else if (items && items.length > 0) {
      map.fitBounds(L.latLngBounds(items.map((i) => [i.lat, i.lng])), { padding: [50, 50], maxZoom: 12 });
    }
  }, [items, focus, map]);

  return null;
}

// Ubicaciones aproximadas: se dibujan como ÁREA (círculo ámbar) con un pin en el centro,
// fuera del cluster (el cluster es solo para direcciones exactas). Cada una abre el mismo popup.
function ApproxAreas({ areas, compact }) {
  const map = useMap();
  const groupRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!map || groupRef.current) return;
    const group = L.featureGroup();
    groupRef.current = group;
    map.addLayer(group);
    setReady(true);
    return () => {
      if (groupRef.current) {
        map.removeLayer(groupRef.current);
        groupRef.current = null;
      }
    };
  }, [map]);

  useEffect(() => {
    if (!ready || !groupRef.current) return;
    const group = groupRef.current;
    group.clearLayers();

    const popupOpts = { className: "custom-popup", closeButton: false, maxWidth: 240, minWidth: 200 };
    areas
      .filter((a) => a.position)
      .forEach((a) => {
        const circle = L.circle(a.position, {
          radius: 700, color: "#f59e0b", weight: 2, fillColor: "#f59e0b", fillOpacity: 0.12,
        });
        const marker = L.marker(a.position, { icon: compact ? exploreApproxIcon : approxIcon, title: a.title, alt: a.title });
        if (a.popup) {
          circle.bindPopup(a.popup, popupOpts);
          marker.bindPopup(a.popup, popupOpts);
        }
        group.addLayer(circle);
        group.addLayer(marker);
      });
  }, [areas, ready, compact]);

  return null;
}

function ResizeMap() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ debounceMoveend: true }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

// Province map
export default function ProvinceMap({ properties = [], focus = null, onPropertyClick, children, explore = false }) {
  const defaultCenter = [-27.3, -64.8];

  // Handler global para el onclick del popup (Leaflet no admite React events en HTML string).
  // Va al tope: nunca después de un return condicional (rules-of-hooks).
  useEffect(() => {
    window.__mapPropertyClick = onPropertyClick;
    return () => { delete window.__mapPropertyClick; };
  }, [onPropertyClick]);

  const markers = (properties || []).filter(
    (p) => p.latitude != null && p.longitude != null
  );

  if (!explore && markers.length === 0) return null;

  // Direcciones EXACTAS → pin clusterizado. Ubicaciones APROXIMADAS (coordinates.exact
  // === false) → área (círculo) fuera del cluster. Ver /properties/map + buildMapMarker.
  const toMarker = (property) => ({
    position: [property.latitude, property.longitude],
    title: property.title || "Ver propiedad",
    popup: buildPopupHtml(property, property.coordinatesExact !== false),
  });
  const exactMarkers = markers.filter((p) => p.coordinatesExact !== false).map(toMarker);
  const approxAreas = markers.filter((p) => p.coordinatesExact === false).map(toMarker);

  return (
    <div className={`relative w-full overflow-hidden ${explore ? "explore-map-canvas" : "h-[350px] md:h-[420px] rounded-xl border border-slate-200 shadow-sm"}`}>
      <style>{POPUP_STYLES}</style>

      <MapContainer
        center={defaultCenter}
        zoom={8}
        maxZoom={19}
        minZoom={explore ? EXPLORE_MIN_ZOOM : undefined}
        maxBounds={explore ? worldBounds : undefined}
        maxBoundsViscosity={explore ? 1 : 0}
        scrollWheelZoom={true}
        zoomSnap={explore ? 0.25 : 1}
        zoomDelta={explore ? 0.5 : 1}
        wheelPxPerZoomLevel={explore ? 150 : 60}
        dragging={true}
        zoomControl={false}
        doubleClickZoom={true}
        touchZoom={true}
        bounceAtZoomLimits={!explore}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          noWrap={explore}
        />

        {explore && <ZoomControl position="bottomleft" />}
        {!explore && <MapView items={markers.map((p) => ({ lat: p.latitude, lng: p.longitude }))} focus={focus} />}
        {explore ? <ResizeMap /> : <ProvinceBoundaries />}
        <MarkerCluster markers={exactMarkers} compact={explore} />
        <ApproxAreas areas={approxAreas} compact={explore} />
        {children}
      </MapContainer>
    </div>
  );
}
