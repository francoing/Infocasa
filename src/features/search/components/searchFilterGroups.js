import { Building2, MapPin, Sparkles, Wallet } from "lucide-react";
import { OPERATION_OPTIONS } from "../search.helpers";

export const filterGroups = [
  { id: "property", label: "Propiedad", icon: Building2, fields: ["operation", "propertyTypeId", "type", "roomsMin", "roomsMax", "bedroomsMin", "bedroomsMax", "parkingMin"] },
  { id: "location", label: "Ubicación", icon: MapPin, fields: ["location", "province", "department", "neighborhood", "zoneId", "zone"] },
  { id: "price", label: "Precio", icon: Wallet, fields: ["currency", "minPrice", "maxPrice"] },
  { id: "extras", label: "Características", icon: Sparkles, fields: ["condition", "petsAllowed", "professionalUse", "agencyId", "features"] },
];

const hasValue = (value) => Array.isArray(value) ? value.length > 0 : value !== "" && value != null && value !== false;
const invalidRange = (min, max) => hasValue(max) && Number(max) < Number(min || 0);

export const countFilters = (fields, filters) => fields.filter((key) => hasValue(filters[key])).length;
export function filterValidationError(filters) {
  const counts = [filters.roomsMin, filters.roomsMax, filters.bedroomsMin, filters.bedroomsMax, filters.parkingMin];
  if (counts.some((value) => hasValue(value) && (!Number.isInteger(Number(value)) || Number(value) < 0))) {
    return "Ambientes, dormitorios y cocheras deben ser números enteros de cero o más.";
  }
  if ([filters.minPrice, filters.maxPrice].some((value) => hasValue(value) && (!Number.isFinite(Number(value)) || Number(value) < 0))) {
    return "El precio debe ser un número de cero o más.";
  }
  if (invalidRange(filters.roomsMin, filters.roomsMax) || invalidRange(filters.bedroomsMin, filters.bedroomsMax)
    || invalidRange(filters.minPrice, filters.maxPrice)) return "El máximo debe ser mayor o igual al mínimo.";
  return "";
}

export function filterGroupLabel(group, filters, propertyTypes) {
  if (group.id === "property") {
    const operation = OPERATION_OPTIONS.find(({ value }) => value && value === filters.operation)?.label;
    const type = propertyTypes.find(({ id }) => String(id) === String(filters.propertyTypeId))?.name || filters.type;
    return [operation, type].filter(Boolean).join(" · ") || group.label;
  }
  if (group.id === "location") return filters.location || filters.department || filters.province || filters.neighborhood || group.label;
  if (group.id === "price") {
    const { minPrice, maxPrice, currency } = filters;
    const format = (value) => Number(value).toLocaleString("es-AR");
    let bounds = "";
    if (hasValue(minPrice) && hasValue(maxPrice)) bounds = `${format(minPrice)} – ${format(maxPrice)}`;
    else if (hasValue(minPrice)) bounds = `Desde ${format(minPrice)}`;
    else if (hasValue(maxPrice)) bounds = `Hasta ${format(maxPrice)}`;
    return [bounds, currency].filter(Boolean).join(" ") || group.label;
  }
  return group.label;
}
