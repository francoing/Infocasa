import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Eye, Loader2, Pause, Pencil, Trash2, X } from "lucide-react";
import { useDeleteDuplicate, useDuplicateProperties, usePauseDuplicate } from "@/hooks/useOwnerDashboard";
import { useToast } from "@/hooks/useToast";
import {
  duplicatesSummary,
  groupKey,
  loadDismissed,
  operationLabel,
  priceText,
  reasonLabel,
  saveDismissed,
  statusLabel,
  visibleGroups,
} from "@/hooks/ownerStats.helpers";

function DuplicateRow({ p, onPause, onDelete, busy }) {
  const where = [p.address, p.city].filter(Boolean).join(", ");
  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-slate-50 p-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {p.image_url ? (
          <img src={p.image_url} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
        ) : (
          <div className="w-16 h-16 rounded-lg bg-slate-200 flex-shrink-0" />
        )}
        <div className="min-w-0">
          <p className="font-bold text-slate-800 truncate">{p.title}</p>
          <p className="text-xs text-slate-500">
            {[operationLabel(p.operation), p.property_type, priceText(p.price_amount, p.price_currency), p.area_total ? `${p.area_total} m²` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {where && <p className="text-xs text-slate-500 truncate">{where}</p>}
          <p className="text-xs text-slate-400">
            {statusLabel(p.status)}
            {p.created_at ? ` · cargada el ${new Date(p.created_at).toLocaleDateString("es-AR")}` : ""}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Link to={`/property/${p.id}`} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 border border-slate-200 hover:bg-slate-100">
          <Eye className="w-3.5 h-3.5" /> Ver
        </Link>
        <Link to={`/dashboard/properties/edit/${p.id}`} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 border border-slate-200 hover:bg-slate-100">
          <Pencil className="w-3.5 h-3.5" /> Editar
        </Link>
        {p.status === "published" && (
          <button type="button" disabled={busy} onClick={() => onPause(p)} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-amber-700 border border-amber-200 hover:bg-amber-50 disabled:opacity-50">
            <Pause className="w-3.5 h-3.5" /> Pausar
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => onDelete(p)} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-50 disabled:opacity-50">
          <Trash2 className="w-3.5 h-3.5" /> Eliminar
        </button>
      </div>
    </li>
  );
}

/**
 * "Detectar duplicadas": busca propiedades propias que parecen ser la misma y deja
 * revisarlas (ver, editar, pausar, eliminar) o descartar el grupo. Spec back
 * `properties/duplicate_detection` (v2.1).
 */
export default function DuplicatesModal({ open, onClose, userId }) {
  const { data, isFetching, isError, refetch } = useDuplicateProperties({ enabled: open });
  const deleteMutation = useDeleteDuplicate();
  const pauseMutation = usePauseDuplicate();
  const toast = useToast();
  const [dismissed, setDismissed] = useState(() => loadDismissed(userId));
  const [removedIds, setRemovedIds] = useState([]);

  useEffect(() => {
    if (!open) return undefined;
    setRemovedIds([]);
    setDismissed(loadDismissed(userId));
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, userId]);

  if (!open) return null;

  const groups = visibleGroups(data?.groups, dismissed, removedIds);
  const busy = deleteMutation.isPending || pauseMutation.isPending;

  const dismiss = (group) => {
    const next = [...dismissed, groupKey(group)];
    setDismissed(next);
    saveDismissed(userId, next);
  };

  const remove = (p) => {
    if (!window.confirm(`¿Eliminar "${p.title}"? Esta acción no se puede deshacer.`)) return;
    deleteMutation.mutate(p.id, {
      onSuccess: () => {
        setRemovedIds((prev) => [...prev, p.id]);
        toast.success("Propiedad eliminada.");
      },
      onError: () => toast.error("No pudimos eliminar la propiedad."),
    });
  };

  const pause = (p) =>
    pauseMutation.mutate(p.id, {
      onSuccess: () => toast.success("Propiedad pausada: ya no se muestra en el sitio."),
      onError: () => toast.error("No pudimos pausar la propiedad."),
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="duplicates-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl"
      >
        <div className="border-b border-slate-100 p-6 pr-14">
          <button type="button" onClick={onClose} aria-label="Cerrar" className="absolute right-3 top-3 rounded-xl p-2 text-slate-500 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
          <h2 id="duplicates-title" className="text-xl font-black text-slate-900">Propiedades repetidas</h2>
          <p className="mt-1 text-sm text-slate-500">
            Comparamos tus propiedades por título, descripción, dirección, precio, superficie y ubicación en el mapa.
          </p>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {isFetching && !data ? (
            <p className="flex items-center gap-2 text-slate-600" role="status">
              <Loader2 className="w-5 h-5 animate-spin" /> Buscando propiedades repetidas…
            </p>
          ) : isError ? (
            <div className="space-y-3">
              <p className="text-sm text-rose-600">No pudimos revisar tus propiedades. Probá de nuevo.</p>
              <button type="button" onClick={() => refetch()} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">Reintentar</button>
            </div>
          ) : (
            <>
              <p className={`flex items-start gap-2 font-bold ${groups.length ? "text-slate-800" : "text-emerald-700"}`} role="status">
                {groups.length === 0 && <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
                {duplicatesSummary(groups.length)}
              </p>
              {groups.map((group) => (
                <div key={groupKey(group)} className="rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {group.reasons.map((r) => (
                        <span key={r} className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">{reasonLabel(r)}</span>
                      ))}
                    </div>
                    <button type="button" onClick={() => dismiss(group)} className="text-xs font-bold text-slate-500 hover:text-slate-800 underline">
                      No son duplicadas
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {group.properties.map((p) => (
                      <DuplicateRow key={p.id} p={p} onPause={pause} onDelete={remove} busy={busy} />
                    ))}
                  </ul>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
