import React from "react";
import { Link } from "react-router-dom";
import Pagination from "@/common/components/Pagination";
import { OPERATION_LABELS, SORT_OPTIONS, formatNumber, formatPercent, labelFor } from "@/hooks/adminMetrics.helpers";
import { cn } from "@/lib/utils";
import CsvButton from "./CsvButton";

const NUM_COLUMNS = [
  { key: "views", label: "Vistas", sort: "views" },
  { key: "leads", label: "Formularios", sort: "leads" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "phone", label: "Teléfono" },
  { key: "contacts", label: "Contactos", sort: "contacts" },
];

/** Ranking de propiedades con orden elegible y paginado. */
export default function PropertyRankingTable({ rows, meta, sort, onSortChange, onPageChange, loading, exportParams }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-slate-100">
        <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Ranking de propiedades</h4>
        <div className="flex flex-wrap items-center gap-2">
        {exportParams && <CsvButton dataset="properties" params={exportParams} />}
        {exportParams && <CsvButton dataset="leads" params={exportParams} label="CSV de formularios" />}
        <select
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Ordenar ranking"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        </div>
      </div>
      <div className={cn("overflow-x-auto", loading && "opacity-60")}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <th className="p-3">#</th>
              <th className="p-3">Propiedad</th>
              <th className="p-3">Publicador</th>
              {NUM_COLUMNS.map((c) => (
                <th key={c.key} className={cn("p-3 text-right", c.sort === sort && "text-slate-900")}>{c.label}</th>
              ))}
              <th className={cn("p-3 text-right", sort === "conversion" && "text-slate-900")}>Conversión</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr><td colSpan={9} className="p-8 text-center text-sm text-slate-500">No hay propiedades con estos filtros.</td></tr>
            ) : (
              rows.map((p, i) => (
                <tr key={p.id} className="hover:bg-slate-50 text-xs">
                  <td className="p-3 font-black text-slate-400 tabular-nums">{(meta?.from ?? 1) + i}</td>
                  <td className="p-3 min-w-[220px]">
                    <div className="flex items-center gap-3">
                      {p.image_url ? (
                        <img src={p.image_url} alt="" className="w-12 h-10 rounded-lg object-cover shrink-0" loading="lazy" />
                      ) : (
                        <div className="w-12 h-10 rounded-lg bg-slate-100 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <Link to={`/property/${p.id}`} className="font-bold text-slate-900 hover:text-blue-600 line-clamp-1">
                          {p.title || `Propiedad #${p.id}`}
                        </Link>
                        <p className="text-[10px] text-slate-500 font-medium truncate">
                          #{p.id} · {labelFor(OPERATION_LABELS, p.operation)} · {p.property_type ?? "—"} · {[p.city, p.zone].filter(Boolean).join(", ") || "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-bold text-slate-700">
                    {p.agency || p.publisher || "—"}
                    {p.agency && p.publisher && <p className="text-[10px] font-medium text-slate-400">{p.publisher}</p>}
                  </td>
                  {NUM_COLUMNS.map((c) => (
                    <td key={c.key} className={cn("p-3 text-right tabular-nums", c.sort === sort ? "font-black text-slate-900" : "font-bold text-slate-600")}>
                      {formatNumber(p[c.key])}
                    </td>
                  ))}
                  <td className={cn("p-3 text-right tabular-nums", sort === "conversion" ? "font-black text-slate-900" : "font-bold text-slate-600")}>
                    {formatPercent(p.conversion)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="p-3">
        <Pagination meta={meta} onPageChange={onPageChange} itemLabel="propiedades" />
      </div>
    </section>
  );
}
