import React from "react";
import { Download } from "lucide-react";
import { useCsvExport } from "@/hooks/useAdminMetrics";

/** Botón "Descargar CSV" de un dataset con los filtros actuales. */
export default function CsvButton({ dataset, params, label = "Descargar CSV" }) {
  const { mutate, isPending, isError } = useCsvExport();

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => mutate({ dataset, ...params })}
        disabled={isPending}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      >
        <Download className="w-3.5 h-3.5" aria-hidden /> {isPending ? "Generando…" : label}
      </button>
      {isError && <span className="text-[11px] font-bold text-red-600">No se pudo descargar.</span>}
    </span>
  );
}
