import React, { useEffect } from "react";
import { CheckCircle2, Loader2, Send, X } from "lucide-react";
import { usePublishDrafts } from "@/hooks/usePublishDrafts";
import { useToast } from "@/hooks/useToast";
import {
  publishErrorMessage,
  publishResultDetails,
  publishSummaryText,
} from "@/hooks/publishDrafts.helpers";

/**
 * Confirmación + resultado de "Publicar" borradores (uno o varios). `ids` vacío = cerrado.
 * `onDone(result)` se llama al publicar (p. ej. para limpiar la selección).
 * Spec `dashboard/bulk_publish`.
 */
export default function PublishDraftsDialog({ ids, title, onClose, onDone }) {
  const open = ids.length > 0;
  const { mutate, isPending, data, error, reset } = usePublishDrafts();
  const toast = useToast();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !isPending) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, isPending, onClose]);

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  if (!open) return null;

  const confirm = () =>
    mutate(ids, {
      onSuccess: (res) => {
        toast.success(publishSummaryText(res));
        onDone?.(res);
      },
    });

  const details = publishResultDetails(data);
  const count = ids.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={isPending ? undefined : onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="publish-drafts-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <button type="button" onClick={onClose} disabled={isPending} aria-label="Cerrar" className="absolute right-3 top-3 rounded-xl p-2 text-slate-500 hover:bg-slate-100">
          <X className="w-5 h-5" />
        </button>

        <h2 id="publish-drafts-title" className="mb-2 pr-10 text-lg font-black text-slate-900">
          {title ?? (count === 1 ? "¿Publicar esta propiedad?" : `¿Publicar ${count} propiedades?`)}
        </h2>

        {data ? (
          <div className="space-y-3" role="status">
            <p className="flex items-center gap-2 font-bold text-emerald-700">
              <CheckCircle2 className="w-5 h-5" /> {publishSummaryText(data)}
            </p>
            {details.length > 0 && (
              <ul className="max-h-48 space-y-1 overflow-y-auto text-xs text-slate-600">
                {details.map((r) => (
                  <li key={r.id} className="rounded-lg bg-slate-50 px-3 py-2">
                    <span className="font-bold">#{r.id}</span> — {r.reason}
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={onClose} className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800">
              Listo
            </button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">
              Van a aparecer en las búsquedas. Los alquileres temporarios quedan en revisión hasta que se apruebe su documento. No usa cupo extra de tu plan.
            </p>
            {error && (
              <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                {publishErrorMessage(error)}
              </p>
            )}
            <div className="flex gap-2">
              <button type="button" onClick={onClose} disabled={isPending} className="flex-1 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-200">
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Publicar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
