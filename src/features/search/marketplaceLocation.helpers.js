import { normalized, territoryAreaToken } from "../explore/components/noaTerritory.helpers";

export function locationMatches(place, { province, department, location }) {
  return (!province || normalized(place.provinceName) === normalized(province))
    && (!department || normalized(place.departmentName) === normalized(department))
    && (!location || normalized(place.localityName) === normalized(location));
}

export function localityAreaToken(place, locations) {
  const token = territoryAreaToken(place);
  if (!token) return "";
  const published = locations.some((entry) => entry.properties_count !== 0
    && normalized(entry.city) === normalized(place.name)
    && locationMatches({ provinceName: entry.province, departmentName: entry.department }, {
      province: place.provinceName, department: place.departmentName,
    }));
  return published ? "" : token;
}

export function inventoryPlaces(locations) {
  return locations.flatMap((record) => {
    const { id, city, province, department, neighborhood, latitude, longitude } = record;
    if (!city || record.properties_count === 0) return [];
    const point = [longitude, latitude].every((coord) => coord != null && Number.isFinite(Number(coord)))
      ? [Number(longitude), Number(latitude)] : undefined;
    const scope = { provinceName: province, departmentName: department, point, inventory: true };
    const locality = { ...scope, id: `inventory-city-${id}`, kind: "locality", name: city };
    return neighborhood ? [locality, {
      ...scope, id: `inventory-neighborhood-${id}`, kind: "neighborhood", name: neighborhood, localityName: city,
    }] : [locality];
  });
}

export function marketplaceLocationFilters(filters, place, locations = [], { named = false } = {}) {
  const next = { ...filters, areaToken: "", location: "", province: "", department: "", neighborhood: "", exactNeighborhood: false,
    zone: "", zoneId: "", lat: null, lng: null, bbox: null };
  if (!place) return next;
  const [lng, lat] = place.point ?? [];
  const focused = { ...next, lat, lng, bbox: place.bounds };

  if (place.kind === "province") return { ...focused, province: place.name };
  if (place.kind === "department") return { ...focused, province: place.provinceName, department: place.name };
  if (place.kind === "locality") {
    const areaToken = named ? "" : localityAreaToken(place, locations);
    if (areaToken) return { ...focused, areaToken };
    return { ...focused, province: place.provinceName, department: place.departmentName, location: place.name };
  }

  const areaToken = named ? "" : territoryAreaToken(place);
  if (areaToken) return { ...focused, areaToken };
  return { ...focused, province: place.provinceName, department: place.departmentName,
    location: place.localityName, neighborhood: place.name, exactNeighborhood: Boolean(place.localityName && place.provinceName) };
}
