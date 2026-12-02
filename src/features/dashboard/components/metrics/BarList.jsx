import React from "react";
import { formatNumber } from "@/hooks/adminMetrics.helpers";

/** Color de datos (azul real; el "blue" de Tailwind en este proyecto es el rojo de marca). */
const DATA_COLOR = "#2563eb";

/**
 * Ranking horizontal de una sola medida (un solo color): etiqueta, barra proporcional y valor.
 * `rows` = [{ key, label, value, share? }]. La barra es relativa al mayor valor.
 */
export default function BarList({ title, rows = [], valueLabel = "visitas", emptyText = "Sin datos en este período." }) {
  const max = Math.max(0, ...rows.map((r) => r.value));

  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 min-w-0">
      <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">{title}</h4>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">{emptyText}</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.key} className="group" title={`${r.label}: ${formatNumber(r.value)} ${valueLabel}`}>
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="font-bold text-slate-700 truncate">{r.label}</span>
                <span className="font-black text-slate-900 tabular-nums shrink-0">
                  {formatNumber(r.value)}
                  {r.share !== undefined && <span className="ml-1 font-bold text-slate-400">({r.share.toLocaleString("es-AR")}%)</span>}
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-opacity group-hover:opacity-80"
                  style={{ width: `${max > 0 ? Math.max(2, (r.value / max) * 100) : 0}%`, backgroundColor: DATA_COLOR }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
