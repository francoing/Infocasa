import MOCK_PROPERTIES, { publicMockPoint } from "../data/properties.js";
import { normalized } from "../../features/explore/components/noaTerritory.helpers.js";

import { matchesMockArea } from "./searchAreas.js";

const neighborhoodKey = (name) => normalized(name).replace(/^barrio /, "");

/**
 * Parsea la query string de un endpoint tipo "/properties/search?city=...&operation=..."
 */
function parseQuery(endpoint) {
  const idx = endpoint.indexOf("?");
  if (idx === -1) return {};

  const params = new URLSearchParams(endpoint.slice(idx));
  const result = {};

  for (const [key, value] of params.entries()) {
    result[key] = value;
  }
  return { ...result, features: params.getAll("features[]") };
}

/**
 * Filtra propiedades según los parámetros de búsqueda.
 * Soportado:
 *   - city (coincidencia exacta)
 *   - operation ("sale" | "rent")
 *   - property_type_id (1=Depto, 2=Casa)
 *   - price_min / price_max
 *   - page / per_page
 */
function filterProperties(endpoint) {
  const filters = parseQuery(endpoint);
  let results = [...MOCK_PROPERTIES];

  // Filtro por ciudad
  if (filters.city) {
    const cityLower = normalized(filters.city);
    results = results.filter(
      (p) =>
        normalized(p.location?.city).includes(cityLower) ||
        (typeof p.location === "string" && normalized(p.location).includes(cityLower))
    );
  }

  // Filtro por operación
  if (filters.operation) {
    const op = filters.operation.toLowerCase();
    results = results.filter((p) => p.operation === op);
  }

  // Filtro por tipo de propiedad
  if (filters.property_type_id) {
    const typeId = parseInt(filters.property_type_id, 10);
    results = results.filter((p) => p.property_type?.id === typeId);
  }

  // Filtro por precio mínimo
  if (filters.price_min) {
    const min = parseFloat(filters.price_min);
    results = results.filter((p) => {
      const price = p.price?.usd || p.price?.amount || 0;
      return price >= min;
    });
  }

  // Filtro por precio máximo
  if (filters.price_max) {
    const max = parseFloat(filters.price_max);
    results = results.filter((p) => {
      const price = p.price?.usd || p.price?.amount || 0;
      return price <= max;
    });
  }

  if (filters.currency) results = results.filter((p) => p.price?.currency === filters.currency);
  for (const [key, select] of [
    ["agency_id", (p) => p.agency?.id],
    ["zone_id", (p) => p.zone?.id],
    ["zone", (p) => p.zone?.slug],
    ["condition", (p) => p.condition],
    ["pets_allowed", (p) => Number(!!p.pets_allowed)],
    ["professional_use", (p) => Number(!!p.professional_use)],
  ]) {
    if (filters[key]) results = results.filter((p) => String(select(p)) === filters[key]);
  }
  if (filters.parking_spaces_min) {
    results = results.filter((p) => (p.parking_spaces ?? 0) >= Number(filters.parking_spaces_min));
  }
  if (filters.features?.length) {
    results = results.filter((p) => filters.features.every((name) => p.features?.some((item) => item.name === name)));
  }
  for (const field of ["province", "department"]) {
    if (filters[field]) results = results.filter((p) => normalized(p.location?.[field]) === normalized(filters[field]));
  }
  if (filters.neighborhood) {
    results = results.filter((p) => filters.exact_neighborhood === "1"
      ? normalized(p.location?.city) === normalized(filters.city)
        && neighborhoodKey(p.location?.neighborhood) === neighborhoodKey(filters.neighborhood)
      : normalized(p.location?.neighborhood).includes(normalized(filters.neighborhood)));
  }
  for (const field of ["rooms", "bedrooms"]) {
    const min = filters[`${field}_min`];
    const max = filters[`${field}_max`];
    if (min) results = results.filter((p) => p.dimensions?.[field] >= Number(min));
    if (max) results = results.filter((p) => p.dimensions?.[field] <= Number(max));
  }
  return filters.area_token ? results.filter((p) => matchesMockArea(filters.area_token, publicMockPoint(p))) : results;
}

export function searchProperties(endpoint) {
  const filters = parseQuery(endpoint);
  const results = filterProperties(endpoint);
  const price = (p) => Number(p.price?.amount ?? p.price?.usd ?? 0);
  if (filters.sort === "price_asc") results.sort((a, b) => price(a) - price(b));
  if (filters.sort === "price_desc") results.sort((a, b) => price(b) - price(a));

  // Paginación
  let page = parseInt(filters.page, 10) || 1;
  let perPage = parseInt(filters.per_page, 10) || 12;
  if (perPage > 50) perPage = 50;

  const total = results.length;
  const totalPages = Math.ceil(total / perPage);
  const start = (page - 1) * perPage;
  const paged = results.slice(start, start + perPage);

  return {
    data: paged,
    meta: {
      current_page: page,
      per_page: perPage,
      total,
      total_pages: totalPages,
      last_page: Math.max(1, totalPages),
      from: paged.length ? start + 1 : null,
      to: paged.length ? start + paged.length : null,
    },
  };
}

export function mapProperties(endpoint) {
  return {
    data: filterProperties(endpoint).map((p) => {
      const point = publicMockPoint(p);
      return {
        id: p.id,
        title: p.title,
        operation: p.operation,
        property_type: p.property_type?.name,
        price: { currency: p.price?.currency, amount: p.price?.amount ?? p.price?.usd ?? 0 },
        image_url: p.images?.[0]?.url ?? null,
        coordinates: point?.latitude != null && point.longitude != null
          ? { lat: point.latitude, lng: point.longitude, exact: !!p.show_exact_address }
          : null,
      };
    }),
  };
}

/**
 * Obtiene una propiedad por ID.
 */
export function getPropertyById(endpoint) {
  // endpoint: "/properties/123"
  const match = endpoint.match(/\/properties\/(\d+)/);
  if (!match) return { data: null };

  const id = parseInt(match[1], 10);
  const property = MOCK_PROPERTIES.find((p) => p.id === id);
  return { data: property || null };
}
