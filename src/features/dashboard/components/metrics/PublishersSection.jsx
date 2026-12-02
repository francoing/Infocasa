import React, { useEffect, useState } from "react";
import Pagination from "@/common/components/Pagination";
import {
  PLAN_STATUS_LABELS,
  PUBLISHER_SORT_OPTIONS,
  formatNumber,
  formatPercent,
  labelFor,
  shortDate,
} from "@/hooks/adminMetrics.helpers";
import { useDebouncedValue, usePublisherRanking } from "@/hooks/useAdminMetrics";
import { cn } from "@/lib/utils";
import PropertyFilterFields, { EMPTY_PROPERTY_FILTERS } from "./PropertyFilterFields";
import CsvButton from "./CsvButton";

const fieldClass = "w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700";

const PLAN_BADGE = {
  active: "bg-emerald-50 text-emerald-700",
  expired: "bg-amber-50 text-amber-700",
  none: "bg-slate-100 text-slate-500",
};

const COLUMNS = [
  { key: "properties", label: "Propiedades", sort: "properties", render: (p) => `${formatNumber(p.published)} / ${formatNumber(p.properties)}` },
  { key: "views", label: "Vistas", sort: "views" },
  { key: "leads", label: "Formularios" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "phone", label: "Teléfono" },
  { key: "contacts", label: "Contactos", sort: "contacts" },
  { key: "conversion", label: "Conversión", sort: "conversion", render: (p) => formatPercent(p.conversion) },
  { key: "featured", label: "Destacadas", sort: "featured", render: (p) => `${formatNumber(p.featured_total)}${p.featured_in_range ? ` (+${p.featured_in_range})` : ""}` },
  { key: "infocoins", label: "InfoMonedas", sort: "infocoins", render: (p) => `${formatNumber(p.infocoins_in_range)} / ${formatNumber(p.infocoins_total)}` },
];

/** Métricas → Inmobiliarias: valor que le entregamos a cada inmobiliaria / publicador. */
export default function PublishersSection({ range, options }) {
  const [filters, setFilters] = useState(EMPTY_PROPERTY_FILTERS);
  const [publisherQ, setPublisherQ] = useState("");
  const [planStatus, setPlanStatus] = useState("");
  const [sort, setSort] = useState("contacts");
  const [page, setPage] = useState(1);
  const debounced = useDebouncedValue({ ...filters, publisher_q: publisherQ, plan_status: planStatus });
  const params = { ...range, ...debounced };

  useEffect(() => setPage(1), [debounced, range.from, range.to, sort]);

  const { data, isLoading, isError, isFetching } = usePublisherRanking({ ...params, sort }, page);
  const rows = data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-end">
          <label className="flex flex-col gap-1 col-span-2 md:col-span-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inmobiliaria o publicador</span>
            <input type="search" className={fieldClass} placeholder="Nombre, email o inmobiliaria" value={publisherQ} onChange={(e) => setPublisherQ(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plan</span>
            <select className={fieldClass} value={planStatus} onChange={(e) => setPlanStatus(e.target.value)}>
              <option value="">Todos</option>
              {Object.entries(PLAN_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ordenar por</span>
            <select className={fieldClass} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar inmobiliarias">
              {PUBLISHER_SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
        </div>
        <details className="group">
          <summary className="cursor-pointer text-xs font-bold text-slate-600">Filtrar por propiedades (zona, tipo, operación…)</summary>
          <div className="pt-3">
            <PropertyFilterFields value={filters} onChange={setFilters} options={options} />
          </div>
        </details>
      </div>

      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-slate-100">
          <div>
            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Valor por inmobiliaria</h4>
            <p className="text-[11px] text-slate-500">Vistas y contactos del período; destacadas e InfoMonedas: en el período / total.</p>
          </div>
          <CsvButton dataset="publishers" params={params} />
        </div>
        {isError && <p className="p-6 text-center text-sm text-red-600">No se pudieron cargar las métricas.</p>}
        <div className={cn("overflow-x-auto", isFetching && "opacity-60")}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <th className="p-3">Inmobiliaria / publicador</th>
                <th className="p-3">Plan</th>
                {COLUMNS.map((c) => (
                  <th key={c.key} className={cn("p-3 text-right whitespace-nowrap", c.sort === sort && "text-slate-900")}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={COLUMNS.length + 2} className="p-8 text-center text-sm text-slate-500">Cargando…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={COLUMNS.length + 2} className="p-8 text-center text-sm text-slate-500">No hay publicadores con estos filtros.</td></tr>
              ) : (
                rows.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 text-xs">
                    <td className="p-3 min-w-[180px]">
                      <p className="font-bold text-slate-900">{p.agency || p.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{p.agency ? `${p.name} · ` : ""}{p.email}</p>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span className={cn("inline-block px-2 py-0.5 rounded-full text-[10px] font-bold", PLAN_BADGE[p.plan_status])}>
                        {labelFor(PLAN_STATUS_LABELS, p.plan_status)}
                      </span>
                      {p.plan && <p className="text-[10px] text-slate-500 mt-0.5">{p.plan}{p.plan_ends_at ? ` · vence ${shortDate(p.plan_ends_at)}` : ""}</p>}
                    </td>
                    {COLUMNS.map((c) => (
                      <td key={c.key} className={cn("p-3 text-right tabular-nums whitespace-nowrap", c.sort === sort ? "font-black text-slate-900" : "font-bold text-slate-600")}>
                        {c.render ? c.render(p) : formatNumber(p[c.key])}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3">
          <Pagination meta={data?.meta} onPageChange={setPage} itemLabel="publicadores" />
        </div>
      </section>
    </div>
  );
}
