import { findTerritory, normalized } from "../explore/components/noaTerritory.helpers";

export const homeSearchKinds = ["province", "department", "locality", "neighborhood"];

export function resolveHomePlace(catalog, input) {
  const query = normalized(input);
  if (query.length < 2) return null;
  const qualifiers = {
    neighborhood: /^barrio /,
    department: /^(departamento|depto|partido)( de)? /,
    province: /^provincia( de)? /,
    locality: /^(localidad|ciudad)( de)? /,
  };
  const exact = [];
  const scoped = [];
  for (const place of catalog) {
    const qualifier = qualifiers[place.kind];
    const name = place.searchName.replace(qualifier, "");
    const term = query.replace(qualifier, "");
    if (term === name) exact.push(place);
    else if (term.startsWith(name + " ")) {
      const context = new Set(normalized([place.localityName, place.departmentName, place.provinceName].join(" ")).split(" "));
      const rest = term.slice(name.length + 1).replace(/^en /, "").split(" ");
      if (rest.every((word) => context.has(word))) scoped.push(place);
    }
  }
  if (exact.length) return exact.length === 1 ? exact[0] : null;
  if (scoped.length) return scoped.length === 1 ? scoped[0] : null;
  const matches = findTerritory(catalog, input);
  return matches.length === 1 ? matches[0] : null;
}
