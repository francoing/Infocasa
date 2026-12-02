import React, { useState } from "react";
import { Mail } from "lucide-react";
import {
  CSV_DATASETS,
  DEVICE_LABELS,
  KPI_LABELS,
  PERIOD_OPTIONS,
  SOURCE_LABELS,
  formatKpi,
  formatNumber,
  formatPercent,
  labelFor,
  rangeLabel,
  withShare,
} from "@/hooks/adminMetrics.helpers";
import { useDebouncedValue, useMetricsReport } from "@/hooks/useAdminMetrics";
import { cn } from "@/lib/utils";
import StatTile from "./StatTile";
import BarList from "./BarList";
import CsvButton from "./CsvButton";
import PropertyFilterFields, { EMPTY_PROPERTY_FILTERS } from "./PropertyFilterFields";

const inputClass = "px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700";

function TopList({ title, rows, render }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 min-w-0">
      <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">{title}</h4>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">Sin datos en este período.</p>
      ) : (
        <ol className="space-y-2">
          {rows.map((r, i) => (
            <li key={r.id} className="flex items-baseline justify-between gap-3 text-xs">
              <span className="font-bold text-slate-700 truncate">{i + 1}. {r.title ?? r.name}</span>
              <span className="font-bold text-slate-500 shrink-0 tabular-nums">{render(r)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Métricas → Reportes: diario / semanal / mensual contra el período anterior, con filtros y CSV. */
export default function ReportsSection({ options }) {
  const [period, setPeriod] = useState("day");
  const [date, setDate] = useState("");
  const [filters, setFilters] = useState(EMPTY_PROPERTY_FILTERS);
  const debounced = useDebouncedValue(filters);
  const { data, isLoading, isError, isFetching } = useMetricsReport({ period, date, ...debounced });
  const exportParams = data ? { from: data.range.from, to: data.range.to, ...debounced } : null;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Tipo de reporte">
            {PERIOD_OPTIONS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPeriod(p.value)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                  period === p.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha dentro del período</span>
            <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          {date && (
            <button type="button" onClick={() => setDate("")} className="text-xs font-bold text-slate-600 underline pb-2">
              Último período completo
            </button>
          )}
        </div>
        <details>
          <summary className="cursor-pointer text-xs font-bold text-slate-600">Filtrar por propiedades (zona, tipo, operación, inmobiliaria…)</summary>
          <div className="pt-3">
            <PropertyFilterFields value={filters} onChange={setFilters} options={options} />
          </div>
        </details>
      </div>

      {isLoading && <p className="p-8 text-center text-sm text-slate-500">Armando el reporte…</p>}
      {isError && <p className="p-8 text-center text-sm text-red-600">No se pudo armar el reporte. Probá de nuevo en un rato.</p>}

      {data && (
        <div className={cn("space-y-4", isFetching && "opacity-70")}>
          <p className="text-sm font-bold text-slate-700">
            Reporte {data.label.toLowerCase()}: {rangeLabel(data.range)}{" "}
            <span className="font-medium text-slate-500">· comparado con {rangeLabel(data.previous_range)}</span>
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {data.kpis.map((k) => (
              <StatTile
                key={k.key}
                label={labelFor(KPI_LABELS, k.key)}
                value={formatKpi(k.key, k.value)}
                delta={k.delta}
                hint={`antes: ${formatKpi(k.key, k.previous)}`}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TopList title="Propiedades con más contactos" rows={data.top_properties} render={(r) => `${formatNumber(r.contacts)} contactos · ${formatNumber(r.views)} vistas`} />
            <TopList title="Inmobiliarias con más contactos" rows={data.top_publishers} render={(r) => `${formatNumber(r.contacts)} · ${formatPercent(r.conversion)}`} />
            <BarList
              title="De dónde llegan"
              rows={withShare(data.sources).map((s) => ({ key: s.key, label: labelFor(SOURCE_LABELS, s.key), value: s.visits, share: s.share }))}
            />
            <BarList
              title="Dispositivo"
              rows={withShare(data.devices).map((s) => ({ key: s.key, label: labelFor(DEVICE_LABELS, s.key), value: s.visits, share: s.share }))}
            />
          </div>

          <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Descargar este período en CSV (Excel)</h4>
            <div className="flex flex-wrap gap-2">
              {CSV_DATASETS.map((d) => (
                <CsvButton key={d.value} dataset={d.value} params={exportParams} label={d.label} />
              ))}
            </div>
          </section>

          <p className="flex items-start gap-2 text-[11px] text-slate-500">
            <Mail className="w-4 h-4 shrink-0" aria-hidden />
            Los admins reciben este reporte por mail: el diario todos los días a las 8 (breve), el semanal los lunes y el mensual el día 1 (completos, con los CSV adjuntos).
          </p>
        </div>
      )}
    </div>
  );
}
