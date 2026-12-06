const fieldMap = {
  operation: "operation",
  property_type_id: "propertyTypeId",
  currency: "currency",
  price_min: "minPrice",
  price_max: "maxPrice",
  rooms_min: "roomsMin",
  rooms_max: "roomsMax",
  bedrooms_min: "bedroomsMin",
  bedrooms_max: "bedroomsMax",
  parking_spaces_min: "parkingMin",
  condition: "condition",
  pets_allowed: "petsAllowed",
  professional_use: "professionalUse",
  features: "features",
  province: "province",
  city: "location",
  neighborhood: "neighborhood",
};

const replacementGroups = [
  { triggers: ["propertyTypeId"], fields: ["type"] },
  { triggers: ["minPrice", "maxPrice"], fields: ["minPrice", "maxPrice"] },
  { triggers: ["roomsMin", "roomsMax"], fields: ["roomsMin", "roomsMax"] },
  { triggers: ["bedroomsMin", "bedroomsMax"], fields: ["bedroomsMin", "bedroomsMax"] },
  { triggers: ["province", "location", "neighborhood"],
    fields: ["province", "department", "location", "neighborhood", "exactNeighborhood", "zoneId", "zone", "lat", "lng", "bbox"] },
];

export function filtersFromText(filters) {
  const result = Object.fromEntries(Object.entries(fieldMap)
    .filter(([key]) => filters[key] !== undefined)
    .map(([key, field]) => [field, typeof filters[key] === "number" ? String(filters[key]) : filters[key]]));
  if (result.neighborhood && result.location && result.province) result.exactNeighborhood = true;
  return result;
}

export function applyTextFilters(current, proposal) {
  const next = { ...current };
  for (const { triggers, fields } of replacementGroups) {
    if (triggers.some((field) => proposal[field] !== undefined)) {
      for (const field of fields) delete next[field];
    }
  }
  if (proposal.currency && proposal.currency !== current.currency) {
    delete next.minPrice;
    delete next.maxPrice;
  }
  return { ...next, ...proposal };
}

