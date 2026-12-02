import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Número destacado con su variación contra el período anterior (si se manda `delta`). */
export default function StatTile({ label, value, hint, delta }) {
  const hasDelta = delta !== null && delta !== undefined;
  const up = hasDelta && delta >= 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 min-w-0">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">{value}</p>
      <div className="mt-1 flex items-center gap-2 text-[11px] font-bold text-slate-500 min-h-[1rem]">
        {hasDelta && (
          <span className={cn("inline-flex items-center gap-0.5", up ? "text-emerald-700" : "text-red-700")}>
            {up ? <ArrowUpRight className="w-3.5 h-3.5" aria-hidden /> : <ArrowDownRight className="w-3.5 h-3.5" aria-hidden />}
            {up ? "+" : ""}
            {delta.toLocaleString("es-AR")}%
          </span>
        )}
        {hint && <span className="truncate">{hint}</span>}
      </div>
    </div>
  );
}
