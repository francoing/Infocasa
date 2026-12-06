import { useEffect, useState } from "react";
import { localityFeatures } from "./noaTerritory.helpers";

export const PAINT_LIMIT = 30;

export function useLocalityPaint({ mutation, catalog, selection, applied, onApply }) {
  const { province, department, government, locality, neighborhood, layer } = selection;
  const scope = [province, department, government].join("-");
  const features = localityFeatures(catalog, { department, government, layer: "localities" });
  const available = !neighborhood && (layer === "localities" || Boolean(locality)) && features.length > 0;
  const editing = Boolean(applied?.localities?.every((id) => features.some(({ properties }) => properties.id === id)));
  const [draft, setDraft] = useState(null);
  const ids = draft?.scope === scope ? draft.ids : null;
  const { isPending, error, reset, mutate } = mutation;

  const start = () => {
    reset();
    setDraft({ scope, ids: new Set(editing ? applied.localities : undefined) });
  };
  const cancel = () => {
    if (isPending) return;
    reset();
    setDraft(null);
  };
  const toggle = (id) => {
    if (isPending) return;
    setDraft((previous) => {
      if (!previous || previous.scope !== scope) return previous;
      const ids = new Set(previous.ids);
      if (ids.has(id)) ids.delete(id);
      else if (ids.size < PAINT_LIMIT) ids.add(id);
      return { scope, ids };
    });
  };
  const apply = () => {
    if (!ids?.size || isPending) return;
    mutate({ province, localities: [...ids] }, {
      onSuccess: ({ token }) => { setDraft(null); onApply(token); },
    });
  };

  useEffect(() => {
    if (!ids || isPending) return;
    const escape = (event) => {
      if (event.key === "Escape") {
        reset();
        setDraft(null);
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [ids, isPending, reset]);

  return {
    ids, features, available, editing, start, cancel, toggle, apply, saving: isPending,
    clear: () => setDraft({ scope, ids: new Set() }),
    error: error?.errors?.localities?.[0] ?? error?.message,
  };
}
