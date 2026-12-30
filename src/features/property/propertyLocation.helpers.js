// Reglas puras de la ubicación de un aviso (spec property/location_pin): qué ciudad se busca,
// si el pin cae en el departamento elegido y cuándo hay que confirmarlo.

const KM_PER_DEGREE = 111.2;
/** Igual que el back (`NoaCatalog::BORDER_KM`): las zonas limítrofes son válidas. */
const BORDER_KM = 3;
const CAPITALS = {
  "Tucumán": "San Miguel de Tucumán", "Salta": "Salta", "Jujuy": "San Salvador de Jujuy",
  "Catamarca": "San Fernando del Valle de Catamarca", "La Rioja": "La Rioja", "Santiago del Estero": "Santiago del Estero",
};

const placeKey = (value) => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().trim().replace(/\s+/g, " ").replace(/^doctor /, "dr. ");
const samePlace = (a, b) => placeKey(a) === placeKey(b);

export const inSelectedArea = (place, province, department) =>
  (!province || samePlace(place.province, province)) && (!department || samePlace(place.department, department));

export const hasPin = ({ latitude, longitude }) => [latitude, longitude].every((n) => n !== null && n !== undefined && n !== "");

/** "Capital" no es una ciudad: el buscador necesita "San Miguel de Tucumán". */
export function mainCity(province, department) {
  if (samePlace(department, "Capital") || placeKey(department) === "dr. manuel belgrano") return CAPITALS[province] || department;
  return department || "";
}

/** Ciudad y punto con los que se busca la dirección: la que escribió la persona o la principal del departamento. */
export function searchArea(locations, province, department, chosen) {
  const city = chosen?.city || mainCity(province, department);
  const place = chosen || locations.find((l) => samePlace(l.city, city)) || locations[0];
  const [lat, lng] = [place?.latitude, place?.longitude].map((n) => (n == null || n === "" ? null : Number(n)));
  return { city, lat, lng };
}

function kmOutside(rings, latitude, longitude) {
  const kmX = KM_PER_DEGREE * Math.cos((latitude * Math.PI) / 180);
  let nearest = Infinity;
  for (const ring of rings) {
    let inside = false;
    let [px, py] = ring[ring.length - 1];
    for (const [x, y] of ring) {
      if ((y > latitude) !== (py > latitude) && longitude < ((px - x) * (latitude - y)) / (py - y) + x) inside = !inside;
      const [ax, ay] = [(longitude - x) * kmX, (latitude - y) * KM_PER_DEGREE];
      const [dx, dy] = [(px - x) * kmX, (py - y) * KM_PER_DEGREE];
      const length = dx * dx + dy * dy;
      const t = length ? Math.max(0, Math.min(1, (ax * dx + ay * dy) / length)) : 0;
      nearest = Math.min(nearest, Math.hypot(ax - t * dx, ay - t * dy));
      [px, py] = [x, y];
    }
    if (inside) return 0;
  }
  return nearest;
}

/** Sin contornos (todavía no cargaron) no se objeta nada: el servidor valida lo mismo. */
export function pinFits(shapes, province, department, { latitude, longitude }) {
  const shape = shapes?.find((d) => samePlace(d.province, province) && samePlace(d.name, department));
  return !shape || kmOutside(shape.rings, Number(latitude), Number(longitude)) <= BORDER_KM;
}

/** Mensaje si falta algo de la ubicación para publicar, o "" si está bien. */
export function pinProblem({ formData, shapes, province, department }) {
  if (!formData.location_touched) return "";
  if (!hasPin(formData)) return "Marcá en el mapa dónde está la propiedad.";
  if (!pinFits(shapes, province, department, formData)) {
    return `El pin del mapa quedó fuera de ${department}, ${province}. Revisá la dirección o mové el pin.`;
  }
  return formData.location_confirmed ? "" : "Revisá el pin en el mapa y tocá “El pin está bien”.";
}

export const distanceLabel = (meters) => (meters < 1000 ? `${meters} m` : `${(meters / 1000).toFixed(1).replace(".", ",")} km`);

/** Búsqueda de la dirección en Google Maps (enlace común, sin clave). */
export const googleMapsUrl = ({ address, city, province }) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([address, city, province, "Argentina"].filter(Boolean).join(", "))}`;
