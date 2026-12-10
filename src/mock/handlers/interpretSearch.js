import { normalized } from "../../features/explore/components/noaTerritory.helpers.js";
import { mockLocations, mockPropertyTypes } from "../data/properties.js";

const within = (query, value) => Boolean(value && ` ${query} `.includes(` ${normalized(value)} `));

function interpretLocation(text) {
  const province = mockLocations.find((place) => within(text, place.province))?.province;
  const city = mockLocations.filter((place) => within(text, place.city))
    .sort((a, b) => b.city.length - a.city.length)[0]?.city;
  const scoped = mockLocations.filter((place) => (!province || place.province === province) && (!city || place.city === city));
  const neighborhoods = scoped.filter((place) => within(text, place.neighborhood))
    .sort((a, b) => b.neighborhood.length - a.neighborhood.length);
  const best = neighborhoods[0]?.neighborhood;
  const matches = new Map(neighborhoods.filter((item) => normalized(item.neighborhood) === normalized(best))
    .map((place) => [`${place.province}:${place.city}`, {
      province: place.province, city: place.city, neighborhood: place.neighborhood,
    }]));
  if (matches.size > 1) return { filters: {}, candidates: [...matches.values()] };
  if (matches.size === 1) return { filters: [...matches.values()][0], candidates: [] };
  return { filters: { ...(province && { province }), ...(city && { city }) }, candidates: [] };
}

// Examples in the local demo; real interpretation remains on the backend.
export function interpretMockSearch(input) {
  const text = normalized(input);
  const { filters, candidates } = interpretLocation(text);
  if (/\btemporari[oa]s?\b/.test(text)) filters.operation = "temporary_rent";
  else if (/\b(alquiler|alquilar|alquilo|renta)\b/.test(text)) filters.operation = "rent";
  else if (/\b(comprar|compra|venta|vendo)\b/.test(text)) filters.operation = "sale";
  const property = mockPropertyTypes.find(({ name }) => within(text, name));
  if (property) filters.property_type_id = property.id;
  const bedrooms = text.match(/\b(\d+|un|uno|dos|tres|cuatro|cinco) dormitorios?\b/);
  if (bedrooms) {
    const value = { un: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 }[bedrooms[1]] ?? Number(bedrooms[1]);
    if (value <= 20) filters.bedrooms_min = value;
  }
  return { data: {
    filters, candidates,
    needs_clarification: candidates.length > 0 || !Object.keys(filters).length,
    clarification: candidates.length ? "ambiguous_location" : null,
  } };
}
