// Helpers puros de "Publicar borradores" (sin fetch ni estado). Spec dashboard/bulk_publish.

/** Ids de los borradores de una lista de propiedades (mapeadas). */
export const draftIds = (properties = []) =>
  properties.filter((p) => p.status === "draft").map((p) => p.id);

/** Agrega o saca un id de la selección (sin mutar). */
export const toggleId = (selected, id) =>
  selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];

/** Deja en la selección solo ids que siguen siendo borradores visibles. */
export const pruneSelection = (selected, properties) => {
  const drafts = new Set(draftIds(properties));
  return selected.filter((id) => drafts.has(id));
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Resumen en una línea de la respuesta del backend. */
export const publishSummaryText = (res) => {
  if (!res) return "";
  const parts = [];
  if (res.published) parts.push(plural(res.published, "publicada", "publicadas"));
  if (res.pending_approval) parts.push(`${res.pending_approval} en revisión`);
  if (res.skipped) parts.push(plural(res.skipped, "omitida", "omitidas"));
  return parts.length ? parts.join(" · ") : "No había borradores para publicar.";
};

/** Filas con motivo (omitidas o en revisión) para mostrar en el resultado. */
export const publishResultDetails = (res) =>
  (res?.results ?? []).filter((r) => r.reason);

/** Mensaje en español para un error del request. */
export const publishErrorMessage = (error) =>
  error?.errors?.ids?.[0] || error?.message || "No se pudieron publicar las propiedades.";
