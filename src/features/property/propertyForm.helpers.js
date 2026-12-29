// Helpers puros del formulario de propiedad: estado inicial, mapeo de initialData,
// construcción del payload multipart y operaciones de imágenes. Fuera del componente/hook
// para mantenerlos finos (la lógica de transformación no infla su complejidad).

export const INITIAL_STATE = {
  title: "",
  description: "",
  price: "",
  price_currency: "USD",
  location_id: "",
  property_type_id: "",
  zone_id: "",
  status: "venta", // operation
  bedrooms: "",
  bathrooms: "",
  rooms: "",
  area: "",
  area_covered: "",
  imageUrl: "",
  gallery: [],
  videos: [],
  featured: false,
  latitude: null,
  longitude: null,
  showExactAddress: true,
  location_touched: true, // al editar arranca en false: si no cambia el lugar, no se pide confirmar
  location_confirmed: false,
  publication_type: "basic",
  infocoins: 0,
  address: "",
  neighborhood: "", // 👈 AGREGADO
  expenses_amount: "",
  expenses_currency: "ARS",
  parking_spaces: "",
  construction_year: "",
  condition: "good",
  disposition: "",
  orientation: "",
  pets_allowed: false,
  professional_use: false,
  features: [],
  certification_document: null,
  floor_plan: null, // File nuevo | { existingUrl } (ya cargado) | null
  floor_plan_removed: false, // true si se quitó el plano que ya tenía (al editar)
};

// Plano (opcional): una imagen. Mismos límites que valida el backend (spec properties/floor_plan).
export const FLOOR_PLAN_ACCEPT = "image/jpeg,image/png,image/webp";
const FLOOR_PLAN_TYPES = FLOOR_PLAN_ACCEPT.split(",");
export const FLOOR_PLAN_MAX_MB = 10;

/** Devuelve el mensaje de error si el archivo no sirve como plano, o null si está bien. */
export const validateFloorPlanFile = (file) => {
  if (!file) return null;
  if (!FLOOR_PLAN_TYPES.includes(file.type)) return "El plano tiene que ser una imagen JPG, PNG o WEBP.";
  if (file.size > FLOOR_PLAN_MAX_MB * 1024 * 1024) return `El plano no puede pesar más de ${FLOOR_PLAN_MAX_MB} MB.`;
  return null;
};

const STATUS_BY_OPERATION = {
  temporary_rent: "temporary_rent",
  rent: "alquiler",
  development: "desarrollo",
};

const OPERATION_BY_STATUS = {
  alquiler: "rent",
  temporary_rent: "temporary_rent",
  desarrollo: "development",
};

const toNum = (v) => (v !== null && v !== undefined ? Number(v) : null);

/**
 * Ubicación más cercana (distancia euclídea) a unas coordenadas dentro de la lista. Los barrios que
 * comparten el punto de su ciudad no dicen nada del pin: en ese caso se elige la ciudad.
 */
export const findClosestLocation = (lat, lng, locs) => {
  let closest = null;
  let minDist = Infinity;
  for (const loc of locs) {
    const dlat = lat - parseFloat(loc.latitude);
    const dlng = lng - parseFloat(loc.longitude);
    const dist = dlat * dlat + dlng * dlng;
    if (dist < minDist) {
      minDist = dist;
      closest = loc;
    }
  }
  if (!closest?.neighborhood) return closest;
  const sameCity = locs.filter((l) => l.city === closest.city && l.province === closest.province);
  const shared = sameCity.some((l) => l !== closest && l.latitude === closest.latitude && l.longitude === closest.longitude);
  return shared ? sameCity.find((l) => !l.neighborhood) || sameCity.find((l) => l.neighborhood === "Centro") || closest : closest;
};


const locationNameKey = (value = "") => String(value ?? "")
  .normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();
const neighborhoodKey = (value) => locationNameKey(value).replace(/^(?:barrio\s+|b\s*[°º]\s*)/u, "");

export function propertyLocationLabel({ neighborhood, city }) {
  if (!neighborhood || locationNameKey(neighborhood) === locationNameKey(city)) return city || "";
  return [neighborhood, city].filter(Boolean).join(" · ");
}

function matchesLocationName(place, query) {
  if (locationNameKey(propertyLocationLabel(place)) === query) return true;
  return Boolean(place.neighborhood && neighborhoodKey(place.neighborhood) === neighborhoodKey(query));
}

/** Resolve the text against the selected province/department, never against an unrelated pin. */
export function resolvePropertyLocation(locations, value, pinLocationId) {
  const pin = locations.find((place) => String(place.id) === String(pinLocationId));
  const query = locationNameKey(value);
  if (!query) return pin ? { location: pin } : { error: "Elegí un barrio o ciudad, o marcá la ubicación en el mapa." };

  const matches = locations.filter((place) => matchesLocationName(place, query));
  const byPlace = new Map();
  for (const place of matches) {
    const key = [locationNameKey(place.city), neighborhoodKey(place.neighborhood)].join("|");
    if (!byPlace.has(key) || place === pin) byPlace.set(key, place);
  }
  if (byPlace.size > 1) return { error: "Hay más de una coincidencia. Elegí el barrio junto con su ciudad en las sugerencias." };
  if (!byPlace.size) return { error: "No encontramos ese barrio o ciudad en el departamento elegido. Revisá el nombre o elegí una sugerencia." };
  return { location: byPlace.values().next().value };
}


/** Mapea la propiedad existente (initialData) al shape del formulario. */
export const mapInitialToForm = (initialData) => ({
  ...INITIAL_STATE,
  title: initialData.title || "",
  description: initialData.description || "",
  price: initialData.price || "",
  price_currency: initialData.priceCurrency || "USD",
  location_id: initialData.locationDetails?.id || initialData.location_id || "",
  property_type_id: initialData.propertyType?.id || initialData.typeId || initialData.property_type_id || "",
  zone_id: initialData.zoneId || initialData.zone?.id || initialData.zone_id || "",
  status: STATUS_BY_OPERATION[initialData.operationRaw] || "venta",
  bedrooms: initialData.bedrooms ?? "",
  bathrooms: initialData.bathrooms ?? "",
  rooms: initialData.rooms ?? "",
  area: initialData.areaTotal ?? "",
  area_covered: initialData.areaCovered ?? "",
  imageUrl: initialData.imageUrl || "",
  gallery: initialData.images?.map((img) => ({ id: img.id, url: img.url, is_cover: img.is_cover })) || [],
  videos: initialData.videos?.map((v) => ({ id: v.id, url: v.url, poster_url: v.poster_url, status: v.status })) || [],
  featured: !!initialData.featured,
  latitude: toNum(initialData.latitude),
  longitude: toNum(initialData.longitude),
  showExactAddress: initialData.showExactAddress !== undefined ? !!initialData.showExactAddress : true,
  // Dirección visible sin pin (ej. importada): hay que marcarlo aunque no se toque nada más.
  location_touched: initialData.showExactAddress !== false && !(initialData.latitude != null && initialData.longitude != null),
  location_confirmed: false,
  location_review_m: initialData.locationReviewMeters ?? null,
  address: initialData.address || "",
  neighborhood: initialData.locationDetails ? propertyLocationLabel(initialData.locationDetails) : initialData.neighborhood || "",
  expenses_amount: initialData.expenses?.amount ?? "",
  expenses_currency: initialData.expenses?.currency || "ARS",
  parking_spaces: initialData.parkingSpaces ?? initialData.parking_spaces ?? "",
  construction_year: initialData.constructionYear ?? initialData.construction_year ?? "",
  condition: initialData.condition || "good",
  disposition: initialData.disposition || "",
  orientation: initialData.orientation || "",
  pets_allowed: !!(initialData.petsAllowed ?? initialData.pets_allowed),
  professional_use: !!(initialData.professionalUse ?? initialData.professional_use),
  features: initialData.features?.map((f) => f.name) || [],
  certification_document: initialData.certificationDocumentUrl
    ? { existingUrl: initialData.certificationDocumentUrl, name: "Comprobante ya cargado" }
    : null,
  floor_plan: initialData.floorPlanUrl ? { existingUrl: initialData.floorPlanUrl } : null,
  floor_plan_removed: false,
});

// Agrega al FormData solo si el valor está seteado (no vacío/null/undefined).
const appendIfSet = (fd, key, val, fn = (v) => v) => {
  if (val !== "" && val !== null && val !== undefined) fd.append(key, fn(val));
};

// Plano: un archivo nuevo lo reemplaza; si se quitó el que ya tenía, se pide borrarlo.
const appendFloorPlan = (fd, formData) => {
  if (formData.floor_plan instanceof File) {
    fd.append("floor_plan", formData.floor_plan);
  } else if (formData.floor_plan_removed) {
    fd.append("remove_floor_plan", "1");
  }
};

/** Construye el multipart/form-data que espera el backend a partir del estado del form. */
export const buildPropertyPayload = (formData, selectedProvince, selectedDepartment) => {
  const fd = new FormData();
  fd.append("title", formData.title);
  fd.append("description", formData.description);
  fd.append("price_amount", Number(formData.price));
  fd.append("price_currency", formData.price_currency || "USD");
  fd.append("location_id", Number(formData.location_id));
  fd.append("province", selectedProvince || "");
  fd.append("department", selectedDepartment || "");
  
  fd.append("address", formData.address || "");

  appendIfSet(fd, "property_type_id", formData.property_type_id, Number);
  
  appendIfSet(fd, "zone_id", formData.zone_id, Number);

  fd.append("operation", OPERATION_BY_STATUS[formData.status] || "sale");

  appendIfSet(fd, "bedrooms", formData.bedrooms, Number);
  appendIfSet(fd, "bathrooms", formData.bathrooms, Number);
  appendIfSet(fd, "rooms", formData.rooms, Number);
  appendIfSet(fd, "area_total", formData.area, Number);
  appendIfSet(fd, "area_covered", formData.area_covered, Number);
  appendIfSet(fd, "latitude", formData.latitude, Number);
  appendIfSet(fd, "longitude", formData.longitude, Number);
  fd.append("show_exact_address", formData.showExactAddress ? "1" : "0");
  if (formData.location_confirmed) fd.append("location_confirmed", "1");
  
  if (formData.expenses_amount !== "") {
    fd.append("expenses_amount", Number(formData.expenses_amount));
    fd.append("expenses_currency", formData.expenses_currency);
  }
  fd.append("parking_spaces", formData.parking_spaces !== "" ? Number(formData.parking_spaces) : 0);
  appendIfSet(fd, "construction_year", formData.construction_year, Number);
  fd.append("condition", formData.condition || "good");
  appendIfSet(fd, "disposition", formData.disposition);
  appendIfSet(fd, "orientation", formData.orientation);
  fd.append("pets_allowed", formData.pets_allowed ? "1" : "0");
  fd.append("professional_use", formData.professional_use ? "1" : "0");
  fd.append("status", "published");
  fd.append("publication_type", formData.publication_type || "basic");
  
  // Enviamos las InfoMonedas al backend
  fd.append("infocoins_amount", formData.infocoins || 0); 

  formData.features.forEach((f) => fd.append("features[]", f));
  if (formData.certification_document instanceof File) {
    fd.append("certification_document", formData.certification_document);
  }
  appendFloorPlan(fd, formData);
  return fd;
};

/**
 * Deriva las operaciones de imágenes al enviar (ver spec property/image_management):
 * archivos nuevos, ids borrados, orden de display y si algo cambió.
 */
export const buildImageOps = (gallery, initialData) => {
  const imageFiles = gallery.filter((item) => item instanceof File);
  const initialIds = (initialData?.images || []).map((img) => img.id);
  const survivingIds = gallery.filter((item) => !(item instanceof File) && item?.id != null).map((item) => item.id);
  const deletedImageIds = initialIds.filter((id) => !survivingIds.includes(id));
  const order = gallery.map((item) => (item instanceof File ? { type: "new" } : { type: "existing", id: item.id }));
  const orderChanged = JSON.stringify(survivingIds) !== JSON.stringify(initialIds.filter((id) => survivingIds.includes(id)));
  const changed = deletedImageIds.length > 0 || imageFiles.length > 0 || orderChanged;
  return { imageFiles, ops: { deletedImageIds, order, changed } };
};
