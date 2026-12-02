import React, { useEffect, useState } from "react";
import {
  CHANNEL_LABELS,
  LEAD_STATUS_LABELS,
  OPERATION_LABELS,
  formatNumber,
  formatPercent,
  labelFor,
} from "@/hooks/adminMetrics.helpers";
import { useDebouncedValue, usePropertyMetricsSummary, usePropertyRanking } from "@/hooks/useAdminMetrics";
import StatTile from "./StatTile";
import DailyChart from "./DailyChart";
import BarList from "./BarList";
import PropertyFilterFields, { EMPTY_PROPERTY_FILTERS } from "./PropertyFilterFields";
import PropertyRankingTable from "./PropertyRankingTable";

/** Tabla chica de contactos y conversión por dimensión (tipo de propiedad / operación). */
function DimensionTable({ title, rows, labels }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden min-w-0">
      <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest p-4 pb-2">{title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <th className="px-4 py-2 text-left">Nombre</th>
              <th className="px-4 py-2 text-right">Vistas</th>
              <th className="px-4 py-2 text-right">Formularios</th>
              <th className="px-4 py-2 text-right">Contactos</th>
              <th className="px-4 py-2 text-right">Conversión</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">Sin datos en este período.</td></tr>
            ) : (
              rows.map((r) => (
                <tr key={r.key}>
                  <td className="px-4 py-2 font-bold text-slate-700">{labels ? labelFor(labels, r.key) : r.key}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-bold text-slate-600">{formatNumber(r.views)}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-bold text-slate-600">{formatNumber(r.leads)}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-black text-slate-900">{formatNumber(r.contacts)}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-bold text-slate-600">{formatPercent(r.conversion)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Métricas → Propiedades: ranking por vistas, contactos por canal y tipo, conversión. Con filtros. */
export default function PropertyMetricsSection({ range, options }) {
  const [filters, setFilters] = useState(EMPTY_PROPERTY_FILTERS);
  const [sort, setSort] = useState("views");
  const [page, setPage] = useState(1);
  const debounced = useDebouncedValue(filters);
  const params = { ...range, ...debounced };

  useEffect(() => setPage(1), [debounced, range.from, range.to, sort]);

  const summary = usePropertyMetricsSummary(params);
  const ranking = usePropertyRanking({ ...params, sort }, page);
  const s = summary.data;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <PropertyFilterFields value={filters} onChange={setFilters} options={options} />
      </div>

      {summary.isError && <p className="p-4 text-center text-sm text-red-600">No se pudieron cargar las métricas. Probá de nuevo en un rato.</p>}

      {s && (
        <div className={summary.isFetching ? "space-y-4 opacity-70" : "space-y-4"}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatTile label="Vistas de propiedades" value={formatNumber(s.totals.views)} hint={`${formatNumber(s.totals.properties)} propiedades`} />
            <StatTile label="Contactos" value={formatNumber(s.totals.contacts)} hint="formulario + WhatsApp + teléfono" />
            <StatTile label="Formularios (leads)" value={formatNumber(s.totals.leads)} />
            <StatTile label="Conversión" value={formatPercent(s.totals.conversion)} hint="contactos / vistas" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DailyChart title="Vistas de propiedades por día" data={s.daily.map((d) => ({ date: d.date, value: d.views }))} unit="vistas" />
            <DailyChart title="Contactos por día" data={s.daily.map((d) => ({ date: d.date, value: d.contacts, detail: `${formatNumber(d.leads)} por formulario` }))} unit="contactos" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BarList
              title="Contactos por canal"
              valueLabel="contactos"
              rows={s.contacts_by_channel.map((c) => ({ key: c.key, label: labelFor(CHANNEL_LABELS, c.key), value: c.count }))}
            />
            <BarList
              title="Estado de los formularios"
              valueLabel="formularios"
              rows={s.leads_by_status.map((c) => ({ key: c.key, label: labelFor(LEAD_STATUS_LABELS, c.key), value: c.count }))}
            />
            <DimensionTable title="Por tipo de propiedad" rows={s.by_property_type} />
            <DimensionTable title="Por operación" rows={s.by_operation} labels={OPERATION_LABELS} />
          </div>
        </div>
      )}

      <PropertyRankingTable
        rows={ranking.data?.items ?? []}
        meta={ranking.data?.meta}
        sort={sort}
        onSortChange={setSort}
        onPageChange={setPage}
        loading={ranking.isFetching}
        exportParams={params}
      />
    </div>
  );
}
