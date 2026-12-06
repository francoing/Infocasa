// Construcción de la query string para GET /properties/search.
// Table-driven para mantener baja la complejidad de useProperties al sumar filtros.
// Fuente de params: .ai/contracts/api-contract.md · PropertySearchRequest.php (backend).

// Filtros de passthrough directo (string/number): clave del front -> param del backend.
const SIMPLE_PARAMS = {
  areaToken: "area_token",
  location: "city",
  province: "province",
  department: "department",
  neighborhood: "neighborhood",
  zoneId: "zone_id",
  zone: "zone",
  minPrice: "price_min",
  maxPrice: "price_max",
  currency: "currency",
  agencyId: "agency_id",
  parkingMin: "parking_spaces_min",
  condition: "condition",
};

const OPERATION_PARAM = { Alquiler: "rent", Venta: "sale" };

// Compat de URLs viejas `?type=Casa|Departamento` cuando no viene un property_type_id.
const legacyTypeSlug = (type) => {
  const t = (type || "").toLowerCase();
  if (t === "departamento" || t === "casa") return t;
  return null;
};

const hasValue = (v) => v !== undefined && v !== null && v !== "";

function addRangeParams(filters, add) {
  for (const [min, max, field] of [
    [filters.roomsMin, filters.roomsMax, "rooms"],
    [filters.bedroomsMin, filters.bedroomsMax, "bedrooms"],
  ]) {
    if (hasValue(min) || hasValue(max)) add(`${field}_min`, hasValue(min) ? min : 0);
    if (hasValue(max)) add(`${field}_max`, max);
  }
}

// Parámetros de FILTRO (sin paginación) que soporta el backend. Compartidos por el
// listado (/properties/search) y el mapa (/properties/map): mismos filtros, distinta
// forma de traer resultados (paginado vs. todo de una).
const buildFilterParts = (filters) => {
  const parts = [];
  const add = (key, val) => parts.push(`${key}=${encodeURIComponent(val)}`);

  for (const [frontKey, param] of Object.entries(SIMPLE_PARAMS)) {
    if (hasValue(filters[frontKey])) add(param, filters[frontKey]);
  }
  if (filters.exactNeighborhood && filters.province && filters.location && filters.neighborhood) add("exact_neighborhood", 1);

  addRangeParams(filters, add);
  for (const feature of filters.features ?? []) add("features[]", feature);

  if (hasValue(filters.propertyTypeId)) {
    add("property_type_id", filters.propertyTypeId);
  } else if (filters.type && filters.type !== "Todos") {
    const slug = legacyTypeSlug(filters.type);
    if (slug) add("property_type_slug", slug);
  }

  if (filters.operation) {
    add("operation", OPERATION_PARAM[filters.operation] || filters.operation);
  }
  if (filters.petsAllowed) add("pets_allowed", 1);
  if (filters.professionalUse) add("professional_use", 1);

  if (filters.sort === "price_asc" || filters.sort === "price_desc") {
    add("sort", filters.sort);
  }

  return parts;
};

const toQueryString = (parts) => (parts.length > 0 ? `?${parts.join("&")}` : "");

/** Query string para GET /properties/search (paginado): filtros + page/per_page. */
export const buildSearchQueryString = (filters = {}) => {
  const parts = buildFilterParts(filters);

  if (filters.page) {
    parts.push(`page=${encodeURIComponent(filters.page)}`);
    parts.push("per_page=6");
  } else {
    parts.push("per_page=12");
  }

  return toQueryString(parts);
};

/** Query string para GET /properties/map (sin paginar): SOLO filtros. El mapa
 *  trae todos los resultados que matchean de una — no usa page/per_page. */
export const buildMapQueryString = (filters = {}) => toQueryString(buildFilterParts(filters));
