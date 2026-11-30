import React, { useState } from "react";
import { CheckCircle2, FileText, Loader2, Send } from "lucide-react";
import { usePublishDrafts } from "@/hooks/usePublishDrafts";
import { useToast } from "@/hooks/useToast";
import {
  publishErrorMessage,
  publishResultDetails,
  publishSummaryText,
} from "@/hooks/publishDrafts.helpers";

const KEEP_NOTE = "Podés revisarlas y publicarlas una por una (o varias a la vez) desde Mis propiedades.";

/**
 * Al terminar una importación que creó borradores: "¿Querés publicar todas las propiedades
 * importadas ahora?" → "Publicar todas (N)" o "Dejarlas en borrador". Cerrar el modal sin
 * elegir las deja en borrador. Spec `dashboard/bulk_publish`.
 */
export default function ImportPublishPrompt({ ids }) {
  const [kept, setKept] = useState(false);
  const { mutate, isPending, data, error } = usePublishDrafts();
  const toast = useToast();

  if (ids.length === 0) return null;

  if (data) {
    const details = publishResultDetails(data);
    return (
      <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4" role="status">
        <p className="flex items-center gap-2 font-bold text-emerald-800">
          <CheckCircle2 className="w-5 h-5" /> {publishSummaryText(data)}
        </p>
        {details.length > 0 && (
          <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-slate-700">
            {details.map((r) => (
              <li key={r.id} className="rounded-lg bg-white px-3 py-2">
                <span className="font-bold">#{r.id}</span> — {r.reason}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (kept) {
    return (
      <p className="flex items-start gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700" role="status">
        <FileText className="w-5 h-5 shrink-0 text-slate-500" />
        <span>
          <strong>Quedaron como borrador.</strong> {KEEP_NOTE}
        </span>
      </p>
    );
  }

  const publishAll = () =>
    mutate(ids, { onSuccess: (res) => toast.success(publishSummaryText(res)) });

  return (
    <section aria-labelledby="import-publish-question" className="space-y-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4">
      <h3 id="import-publish-question" className="font-black text-emerald-900">
        ¿Querés publicar todas las propiedades importadas ahora?
      </h3>
      <p className="text-xs text-emerald-900/80">
        Van a aparecer en las búsquedas (los alquileres temporarios quedan en revisión). Si cerrás esta ventana sin elegir, quedan como borrador.
      </p>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
          {publishErrorMessage(error)}
        </p>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={publishAll}
          disabled={isPending}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Publicar todas ({ids.length})
        </button>
        <button
          type="button"
          onClick={() => setKept(true)}
          disabled={isPending}
          className="flex-1 rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Dejarlas en borrador
        </button>
      </div>
      <p className="text-xs text-slate-600">{KEEP_NOTE}</p>
    </section>
  );
}
