import L from "leaflet";
import { cardImageUrls, stepIndex } from "../../../lib/cardImages";

// Helpers puros del mapa (ProvinceMap): íconos, popup y estilos. Separados para mantener
// ProvinceMap.jsx bajo el límite de líneas y aislar el HTML/CSS del comportamiento.

/* Ícono rojo personalizado — reemplaza el pin default de Leaflet (direcciones exactas). */
const createRedIcon = (size = 32) =>
  new L.DivIcon({
    className: "",
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      background: #ff0019;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(255,0,25,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s;
    "><svg xmlns="http://www.w3.org/2000/svg" width="${size * 0.5}" height="${size * 0.5}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 8)],
  });

export const markerIcon = createRedIcon(32);

// Ícono para ubicaciones APROXIMADAS (coordinates.exact === false): pin ámbar semi-
// transparente, para distinguirlo del rojo de las direcciones exactas.
export const approxIcon = createRedIcon(28);
approxIcon.options.html = approxIcon.options.html
  .replace(/#ff0019/g, "#f59e0b")
  .replace("rgba(255,0,25,0.4)", "rgba(245,158,11,0.4)");

/* Ícono base del cluster (el conteo se inyecta en iconCreateFunction). */
export const clusterIcon = L.divIcon({
  className: "",
  html: `<div style="
    width: 44px; height: 44px;
    background: #ff0019;
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 2px 12px rgba(255,0,25,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    font: 700 13px/1 'Plus Jakarta Sans', sans-serif;
    color: white;
  "></div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

const compactIcon = (hitSize, className, text = "") => L.divIcon({
  className: "infocasa-property-target",
  html: `<span class="${className}">${text}</span>`,
  iconSize: [hitSize, hitSize],
  iconAnchor: [hitSize / 2, hitSize / 2],
  popupAnchor: [0, -12],
});

export const exploreMarkerIcon = compactIcon(32, "infocasa-property-dot");
export const exploreApproxIcon = compactIcon(32, "infocasa-property-dot infocasa-property-dot--approx");
export const makeExploreClusterIcon = (count) =>
  compactIcon(38, "infocasa-property-cluster", count > 99 ? "99+" : count);

const formatPrice = (price, currency) => {
  const symbol = currency === "USD" ? "U$D" : "$";
  return `${symbol} ${Number(price).toLocaleString("es-AR")}`;
};

// Escapa texto que va dentro del HTML del popup (Leaflet recibe un string, no JSX).
const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const ARROW_LEFT = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m15 18-6-6 6-6"/></svg>`;
const ARROW_RIGHT = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>`;

// Fotos del popup: con más de una, flechas para pasarlas sin entrar a la ficha (2.6).
const popupGallery = (property) => {
  const images = cardImageUrls(property, 8);
  if (images.length === 0) return "";
  const arrows = images.length > 1
    ? `<button type="button" class="custom-popup-arrow custom-popup-arrow--prev" aria-label="Foto anterior" onclick="window.__icPopupPhoto && window.__icPopupPhoto(event, this, -1)">${ARROW_LEFT}</button>
       <button type="button" class="custom-popup-arrow custom-popup-arrow--next" aria-label="Foto siguiente" onclick="window.__icPopupPhoto && window.__icPopupPhoto(event, this, 1)">${ARROW_RIGHT}</button>
       <span class="custom-popup-count">1/${images.length}</span>`
    : "";
  return `<div class="custom-popup-img" data-images="${esc(JSON.stringify(images))}" data-index="0">
      <img src="${esc(images[0])}" alt="${esc(property.title)}" />${arrows}
    </div>`;
};

/**
 * Pasa la foto del popup del mapa (lo llaman las flechas del HTML del popup). Lee la lista de
 * fotos guardada en el propio popup, así no hace falta estado de React.
 */
export function showPopupPhoto(event, button, delta) {
  event?.preventDefault?.();
  event?.stopPropagation?.();
  const box = button?.closest?.(".custom-popup-img");
  if (!box) return;
  let images = [];
  try {
    images = JSON.parse(box.dataset.images || "[]");
  } catch {
    images = [];
  }
  if (images.length < 2) return;
  const index = stepIndex(Number(box.dataset.index) || 0, delta, images.length);
  box.dataset.index = String(index);
  const img = box.querySelector("img");
  if (img) img.src = images[index];
  const count = box.querySelector(".custom-popup-count");
  if (count) count.textContent = `${index + 1}/${images.length}`;
}

// Popup de una propiedad. `exact === false` agrega el aviso de ubicación aproximada
// (es la zona/barrio, no la dirección exacta). En celular es una tarjeta horizontal compacta.
export const buildPopupHtml = (property, exact) => {
  const approxNote = exact
    ? ""
    : `<div class="custom-popup-approx"><svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg> Ubicación aproximada</div>`;
  const city = property.locationDetails?.city || "";
  const province = property.locationDetails?.province ? `, ${property.locationDetails.province}` : "";
  return /*html*/`
    <div class="custom-popup-inner">
      ${popupGallery(property)}
      <div class="custom-popup-body">
        <p class="custom-popup-price">${formatPrice(property.price, property.priceCurrency)}</p>
        <p class="custom-popup-title">${esc(property.title)}</p>
        <div class="custom-popup-details">
          ${property.bedrooms > 0 ? `<span><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7"/><path d="M21 7V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3"/><path d="M7 7V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v3"/></svg> ${esc(property.bedrooms)}</span>` : ""}
          ${property.bathrooms > 0 ? `<span><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z"/><path d="M6 12V5a2 2 0 0 1 2-2h3v2.25"/><path d="M4 21l1-1.5"/><path d="M20 21l-1-1.5"/></svg> ${esc(property.bathrooms)}</span>` : ""}
          ${property.areaTotal > 0 ? `<span><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg> ${esc(property.areaTotal)}m²</span>` : ""}
        </div>
        <div class="custom-popup-location">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>${esc(city)}${esc(province)}</span>
        </div>
        ${approxNote}
        <button type="button" onclick="window.__mapPropertyClick && window.__mapPropertyClick(${Number(property.id)})" class="custom-popup-btn">
          Ver detalle
        </button>
      </div>
    </div>
  `;
};

// Estilos del popup y clusters — scoped por las clases custom-popup* / marker-cluster*.
export const POPUP_STYLES = `
  .custom-popup .leaflet-popup-content-wrapper {
    border-radius: 14px !important;
    padding: 0 !important;
    overflow: hidden !important;
    box-shadow: 0 6px 24px rgba(0,0,0,0.16) !important;
    font-family: 'Plus Jakarta Sans', sans-serif !important;
  }
  .custom-popup .leaflet-popup-content {
    margin: 0 !important;
    padding: 0 !important;
    width: 240px !important;
  }
  .custom-popup .leaflet-popup-tip { box-shadow: none !important; }
  .custom-popup-inner { display: flex; flex-direction: column; }
  .custom-popup-img { position: relative; width: 100%; height: 130px; overflow: hidden; background: #e2e8f0; }
  .custom-popup-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .custom-popup-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); width: 28px; height: 28px; border-radius: 9999px;
    display: flex; align-items: center; justify-content: center; border: 0; cursor: pointer;
    background: rgba(255,255,255,0.92); color: #0f172a; box-shadow: 0 1px 4px rgba(0,0,0,0.25);
  }
  .custom-popup-arrow--prev { left: 6px; }
  .custom-popup-arrow--next { right: 6px; }
  .custom-popup-count {
    position: absolute; bottom: 6px; right: 6px; padding: 1px 6px; border-radius: 9999px;
    background: rgba(15,23,42,0.7); color: #fff; font-size: 10px; font-weight: 700;
  }
  .custom-popup-body { padding: 10px 12px 12px; min-width: 0; }
  .custom-popup-title {
    font-size: 12px; font-weight: 700; color: #334155; line-height: 1.3; margin: 0 0 4px 0;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .custom-popup-price { font-size: 15px; font-weight: 900; color: #0f172a; margin: 0 0 2px 0; }
  .custom-popup-details {
    display: flex; gap: 10px; font-size: 11px; color: #64748b; font-weight: 600; margin-bottom: 4px;
  }
  .custom-popup-details span { display: flex; align-items: center; gap: 3px; }
  .custom-popup-location {
    font-size: 10px; color: #94a3b8; display: flex; align-items: center; gap: 3px; margin-bottom: 8px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .custom-popup-location span { overflow: hidden; text-overflow: ellipsis; }
  .custom-popup-btn {
    display: block; width: 100%; padding: 7px 0; background: #ff0019; color: white;
    font-size: 11px; font-weight: 700; border: none; border-radius: 8px; cursor: pointer; transition: background 0.15s;
  }
  .custom-popup-btn:hover { background: #cc0014; }
  .custom-popup-approx {
    display: flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700;
    color: #b45309; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px;
    padding: 3px 6px; margin-bottom: 6px;
  }
  /* Celular: tarjeta horizontal compacta (foto a la izquierda) para no tapar el mapa. */
  @media (max-width: 639px) {
    .custom-popup .leaflet-popup-content { width: 264px !important; }
    .custom-popup-inner { flex-direction: row; }
    .custom-popup-img { width: 104px; height: auto; min-height: 112px; flex-shrink: 0; }
    .custom-popup-arrow { width: 24px; height: 24px; }
    .custom-popup-arrow--prev { left: 4px; }
    .custom-popup-arrow--next { right: 4px; }
    .custom-popup-body { padding: 8px 10px; flex: 1; }
    .custom-popup-price { font-size: 14px; }
    .custom-popup-title { font-size: 11px; -webkit-line-clamp: 1; }
    .custom-popup-details { font-size: 10px; gap: 8px; margin-bottom: 2px; }
    .custom-popup-location { margin-bottom: 6px; }
    .custom-popup-btn { padding: 5px 0; font-size: 10px; }
  }
  .marker-cluster-small, .marker-cluster-medium, .marker-cluster-large { background: transparent !important; }
  .marker-cluster-small div, .marker-cluster-medium div, .marker-cluster-large div { background: transparent !important; }
`;
