export const placeOptions = (places, department, government) => ({
  departments: places.filter((place) => place.kind === "department"),
  governments: places.filter((place) => place.kind === "government" && (!department || place.departments.includes(department))),
  localities: places.filter((place) => place.kind === "locality"
    && (!department || place.department === department) && (!government || place.government === government)),
});

export function localityFeatures(catalog, { locality, department, government, layer }) {
  if (layer !== "localities" && !department && !government && !locality) return [];
  return catalog.localities.data?.features.filter(({ properties }) => {
    if (locality) return properties.id === locality;
    return (!department || properties.department === department) && (!government || properties.government === government);
  }) ?? [];
}

export const makePolygon = (points) => {
  const ring = [];
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  for (const [lat, lng] of points) {
    const coordinate = [Number(lng.toFixed(7)), Number(lat.toFixed(7))];
    if (!same(coordinate, ring.at(-1))) ring.push(coordinate);
  }
  if (same(ring[0], ring.at(-1))) ring.pop();
  if (ring.length < 3) return null;
  return { type: "Polygon", coordinates: [[...ring, ring[0]]] };
};

export const displayRing = (geometry) => geometry?.coordinates[0].slice(0, -1).map(([lng, lat]) => [lat, lng]) ?? [];

export const normalized = (value) => String(value ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "")
  .toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu, " ").trim();

const typeLabel = (place) => ({ province: "Provincia", department: "Departamento", locality: "Localidad", neighborhood: "Barrio" })[place.kind]
  || place.category || "Gobierno local";

function placeDescription(place, byId) {
  const { provinceName: province, departmentName: directDepartment } = place;
  if (place.kind === "neighborhood") return [place.localityName, province].filter(Boolean).join(" · ");
  const relatedDepartments = place.departments?.map((id) => byId.get(id)?.name).filter(Boolean) ?? [];
  const government = byId.get(place.government);
  const departmentLabel = directDepartment ? `Depto. ${directDepartment}` : relatedDepartments.join(", ");
  return [province, departmentLabel, government && `${typeLabel(government)} de ${government.name}`].filter(Boolean).join(" · ");
}

export function indexTerritory(provinces, places, additional = []) {
  const byId = new Map([...provinces, ...places].map((place) => [place.id, place]));
  const seen = new Set();
  const geography = new Set();
  return [...provinces, ...places, ...additional].flatMap((place) => {
    const name = normalized(place.name);
    const isLocality = place.kind === "locality";
    const aliasOfCensus = isLocality && place.census && place.census !== place.id
      && normalized(byId.get(place.census)?.name) === name;
    const key = `${place.kind}:${place.province}:${place.id}`;
    if (aliasOfCensus || seen.has(key) || (!place.point && !place.bounds && !place.inventory)) return [];
    const provinceName = place.provinceName ?? byId.get(place.province)?.name;
    const departmentName = place.departmentName ?? byId.get(place.department)?.name;
    const localityName = place.localityName ?? byId.get(place.locality)?.name;
    const identity = place.kind === "neighborhood" ? name.replace(/^barrio /, "") : name;
    const matchKey = [place.kind, identity, provinceName, place.kind === "neighborhood" ? "" : departmentName, localityName].map(normalized).join("|");
    if (place.inventory && geography.has(matchKey)) return [];
    geography.add(matchKey);
    seen.add(key);
    const entry = { ...place, provinceName, departmentName, localityName, label: typeLabel(place) };
    const description = place.kind === "province" ? "Provincia" : placeDescription(entry, byId);
    return [{ ...entry, searchName: name, description,
      searchContext: normalized(`${name} ${description} ${entry.label}`) }];
  });
}

function matchRank(place, query) {
  const name = place.kind === "neighborhood" ? place.searchName.replace(/^barrio /, "") : place.searchName;
  const term = place.kind === "neighborhood" ? query.replace(/^barrio /, "") : query;
  if (name === term) return 0;
  if (name.startsWith(term + " ")) return 1;
  if (name.startsWith(term)) return 2;
  if (name.includes(term)) return 3;
  return 4;
}

export function findTerritory(index, input) {
  const query = normalized(input);
  if (query.length < 2) return [];
  const words = query.split(" ");
  const priority = { locality: 0, neighborhood: 1, government: 2, department: 3, province: 4 };
  return index.filter((place) => words.every((word) => place.searchContext.includes(word)))
    .sort((a, b) => {
      const rank = matchRank(a, query);
      return rank - matchRank(b, query) || priority[a.kind] - priority[b.kind]
        || (rank === 2 && a.kind === "neighborhood" ? a.name.length - b.name.length : 0)
        || a.name.localeCompare(b.name, "es-AR");
    })
    .slice(0, 8);
}

export function territorySelection(place) {
  const selection = { province: place.province, department: "", government: "", locality: "", neighborhood: "", layer: "departments" };
  if (place.kind === "neighborhood") {
    return { ...selection, department: place.department || "", government: place.government || "",
      locality: place.locality, neighborhood: place.id, layer: "localities" };
  }
  if (place.kind === "locality") {
    return { ...selection, department: place.department || "", government: place.government || "", locality: place.id, layer: "localities" };
  }
  if (place.kind === "department") return { ...selection, department: place.id };
  if (place.kind === "government") return { ...selection, government: place.id, layer: "governments" };
  return selection;
}

export function territoryAreaToken(place) {
  if (!place?.bounds) return "";
  if (place.kind === "locality") return `territory:${place.province}-localities:${place.id}`;
  if (place.kind === "neighborhood") return `territory:${place.locality}-neighborhoods:${place.id}`;
  return "";
}
