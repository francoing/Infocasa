// Helpers puros de la búsqueda: leer/escribir filtros desde la URL y derivar
// opciones de ubicación en cascada. Sin JSX ni estado (ver .ai/context/architecture.md).

const DEFAULT_FILTERS = {
  areaToken: "",
  location: "",
  province: "",
  department: "",
  neighborhood: "",
  exactNeighborhood: false,
  zoneId: "",
  zone: "",
  minPrice: "",
  maxPrice: "",
  currency: "",
  propertyTypeId: "",
  type: "",
  agencyId: "",
  operation: "",
  roomsMin: "",
  roomsMax: "",
  bedroomsMin: "",
  bedroomsMax: "",
  parkingMin: "",
  condition: "",
  petsAllowed: false,
  professionalUse: false,
  sort: "recent",
};

// Claves booleanas: en la URL viajan como "1".
const BOOL_KEYS = ["petsAllowed", "professionalUse", "exactNeighborhood"];
const LOCATION_KEYS = ["location", "province", "department", "neighborhood"];
const FOCUS_KEYS = ["lat", "lng", "bbox"];

const coordinate = (value, limit) => {
  if (value == null || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
};

export const readFocus = ({ lat, lng, bbox }) => {
  const latitude = coordinate(lat, 90);
  const longitude = coordinate(lng, 180);
  if (latitude === null || longitude === null) return null;
  const rawBounds = Array.isArray(bbox) ? bbox : String(bbox ?? "").split(",");
  const bounds = rawBounds.map((value, i) => coordinate(value, i % 2 === 0 ? 180 : 90));
  const validBounds = bounds.length === 4 && bounds.every((value) => value !== null)
    && bounds[0] < bounds[2] && bounds[1] < bounds[3];

  return { lat: latitude, lng: longitude, bbox: validBounds ? bounds : null };
};

/** Reconstruye el objeto de filtros (draft) desde los searchParams de la URL. */
export const readFilters = (searchParams) => {
  const out = { ...DEFAULT_FILTERS };
  for (const key of Object.keys(DEFAULT_FILTERS)) {
    const raw = searchParams.get(key);
    if (raw === null) continue;
    out[key] = BOOL_KEYS.includes(key) ? raw === "1" : raw;
  }
  out.sort = ["price_asc", "price_desc"].includes(out.sort) ? out.sort : "recent";
  const focus = readFocus(Object.fromEntries(FOCUS_KEYS.map((key) => [key, searchParams.get(key)])));
  return {
    ...out,
    features: [...searchParams.getAll("features[]"), ...searchParams.getAll("features")].filter(Boolean),
    ...focus,
  };
};

/** Formato compartido por listado y mapa, también para enlaces que se puedan compartir. */
export const filtersToUrlParams = (filters) => {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_FILTERS)) {
    const value = filters[key];
    if (BOOL_KEYS.includes(key)) {
      if (value) params.set(key, "1");
    } else if (value !== "" && value != null && !(key === "sort" && value === "recent")) {
      params.set(key, value);
    }
  }
  for (const feature of filters.features ?? []) params.append("features[]", feature);
  const focus = readFocus(filters);
  if (focus) {
    params.set("lat", focus.lat);
    params.set("lng", focus.lng);
    if (focus.bbox) params.set("bbox", focus.bbox.join(","));
  }
  return params;
};

export const updateFilter = (filters, key, value) => {
  if (key === "propertyTypeId") return { ...filters, [key]: value, type: "" };
  if (LOCATION_KEYS.includes(key) && filters[key] !== value) {
    return { ...filters, [key]: value, exactNeighborhood: false, lat: null, lng: null, bbox: null };
  }
  return { ...filters, [key]: value };
};

export const readPage = (value) => {
  const page = Number(value);
  return /^\d+$/.test(value ?? "") && Number.isSafeInteger(page) && page > 0 ? page : 1;
};

export const searchViewUrl = (path, filters = {}) => {
  const qs = filtersToUrlParams(filters).toString();
  return qs ? `${path}?${qs}` : path;
};

const distinctSorted = (values) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));

const normalizedPlace = (value) => String(value ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "")
  .trim().toLowerCase();

/** Límites oficiales para la cobertura y nombres históricos para avisos existentes. */
export function deriveLocationOptions(locations, province, official) {
  const provinceNames = new Map(official.provinces.map((place) => [place.id, place.name]));
  const options = new Map();
  const add = (name, provinceName) => {
    if (!name || (province && normalizedPlace(province) !== normalizedPlace(provinceName))) return;
    const key = JSON.stringify([normalizedPlace(provinceName), normalizedPlace(name)]);
    if (!options.has(key)) options.set(key, { key, name, province: provinceName });
  };
  official.departments.forEach((place) => add(place.name, provinceNames.get(place.province)));
  locations.forEach((place) => add(place.department, place.province));
  const officialNames = new Set([...provinceNames.values()].map(normalizedPlace));
  const provinces = distinctSorted([...provinceNames.values(),
    ...locations.map(({ province: name }) => name).filter((name) => !officialNames.has(normalizedPlace(name))),
    province]);
  const departments = [...options.values()].sort((a, b) => a.name.localeCompare(b.name, "es")
    || (a.province || "").localeCompare(b.province || "", "es"));
  return { provinces, departments };
}

export function departmentOption(departments, department, province) {
  return departments.find((item) => normalizedPlace(item.name) === normalizedPlace(department)
    && normalizedPlace(item.province) === normalizedPlace(province));
}

/**
 * Arma la URL del mapa (/explore) desde los filtros del listado, conservando TODOS los
 * filtros (paridad listado → mapa; mismo esquema de query params). Si el filtro trae coords
 * de una sugerencia elegida (`lat`/`lng`/`bbox`), las emite para que el mapa haga zoom.
 */
export const searchToExploreUrl = (filters) => searchViewUrl("/explore", filters);

export const OPERATION_OPTIONS = [
  { value: "", label: "Todas las operaciones" },
  { value: "sale", label: "Comprar" },
  { value: "rent", label: "Alquilar" },
  { value: "temporary_rent", label: "Alquiler temporario" },
  { value: "development", label: "Emprendimientos" },
];

export const CONDITION_OPTIONS = [
  { value: "", label: "Cualquier condición" },
  { value: "new", label: "A estrenar" },
  { value: "under_construction", label: "En construcción" },
  { value: "good", label: "Buen estado" },
  { value: "to_refurbish", label: "A refaccionar" },
];
