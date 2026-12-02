import React, { useState } from "react";
import {
  DEVICE_LABELS,
  SOURCE_LABELS,
  deltaPercent,
  formatNumber,
  labelFor,
  withShare,
} from "@/hooks/adminMetrics.helpers";
import { useTrafficMetrics } from "@/hooks/useAdminMetrics";
import StatTile from "./StatTile";
import DailyChart from "./DailyChart";
import HourHeatmap from "./HourHeatmap";
import BarList from "./BarList";
import CsvButton from "./CsvButton";

const selectClass =
  "px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500";

const rowsFrom = (list, labels) =>
  withShare(list).map((r) => ({ key: r.key, label: labels ? labelFor(labels, r.key) : r.key, value: r.visits, share: r.share }));

/** Métricas → Tráfico: quién visita el sitio, cuándo y desde qué dispositivo. */
export default function TrafficSection({ range, options }) {
  const [device, setDevice] = useState("");
  const [source, setSource] = useState("");
  const { data, isLoading, isError, isFetching } = useTrafficMetrics({ ...range, device, source });

  if (isLoading) return <p className="p-8 text-center text-sm text-slate-500">Cargando métricas…</p>;
  if (isError || !data) return <p className="p-8 text-center text-sm text-red-600">No se pudieron cargar las métricas. Probá de nuevo en un rato.</p>;

  const { totals, previous_totals: prev } = data;
  const mobile = data.devices.find((d) => d.key === "mobile")?.visits ?? 0;
  const mobileShare = totals.visits > 0 ? Math.round((mobile / totals.visits) * 100) : 0;

  return (
    <div className={isFetching ? "space-y-4 opacity-70 transition-opacity" : "space-y-4 transition-opacity"}>
      <div className="flex flex-wrap gap-2">
        <CsvButton dataset="traffic" params={{ ...range, device, source }} label="CSV por día" />
        <select className={selectClass} value={device} onChange={(e) => setDevice(e.target.value)} aria-label="Dispositivo">
          <option value="">Todos los dispositivos</option>
          {(options?.devices ?? Object.keys(DEVICE_LABELS)).map((d) => (
            <option key={d} value={d}>{labelFor(DEVICE_LABELS, d)}</option>
          ))}
        </select>
        <select className={selectClass} value={source} onChange={(e) => setSource(e.target.value)} aria-label="Origen">
          <option value="">Todos los orígenes</option>
          {(options?.sources ?? Object.keys(SOURCE_LABELS)).map((s) => (
            <option key={s} value={s}>{labelFor(SOURCE_LABELS, s)}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile label="Visitas (páginas vistas)" value={formatNumber(totals.visits)} delta={deltaPercent(totals.visits, prev?.visits)} hint="vs. período anterior" />
        <StatTile label="Visitantes únicos" value={formatNumber(totals.visitors)} delta={deltaPercent(totals.visitors, prev?.visitors)} />
        <StatTile label="Páginas por sesión" value={totals.pages_per_session.toLocaleString("es-AR")} hint={`${formatNumber(totals.sessions)} sesiones`} />
        <StatTile label="Desde el celular" value={`${mobileShare}%`} hint="de las visitas" />
      </div>

      <DailyChart
        title="Visitas por día"
        data={data.daily.map((d) => ({ date: d.date, value: d.visits, detail: `${formatNumber(d.visitors)} visitantes` }))}
      />

      <HourHeatmap cells={data.heatmap} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BarList title="Dispositivo" rows={rowsFrom(data.devices, DEVICE_LABELS)} />
        <BarList title="De dónde llegan" rows={rowsFrom(data.sources, SOURCE_LABELS)} />
        <BarList title="Ciudades (aproximado)" rows={rowsFrom(data.cities)} emptyText="Todavía no hay ciudades resueltas." />
        <BarList title="Navegador" rows={rowsFrom(data.browsers)} />
        <BarList title="Sistema" rows={rowsFrom(data.os)} />
        <BarList title="Páginas más vistas" rows={rowsFrom(data.top_pages)} />
      </div>
    </div>
  );
}
