import React, { useState } from "react";
import { WEEKDAY_LABELS, formatNumber, heatmapGrid, peakCell } from "@/hooks/adminMetrics.helpers";

/** Escala secuencial de un solo tono (claro = pocas visitas, oscuro = muchas). */
const STEPS = ["#f1f5f9", "#dbeafe", "#93c5fd", "#3b82f6", "#1d4ed8", "#1e3a8a"];

function colorFor(value, max) {
  if (!value || !max) return STEPS[0];
  const idx = Math.min(STEPS.length - 1, 1 + Math.floor((value / max) * (STEPS.length - 2) + 0.0001));
  return STEPS[idx];
}

/** Mapa de calor día de la semana × hora (hora local). `cells` = [{ weekday 1-7, hour 0-23, visits }]. */
export default function HourHeatmap({ cells = [] }) {
  const [hover, setHover] = useState(null);
  const { grid, max } = heatmapGrid(cells);
  const peak = peakCell(cells);

  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Visitas por día y hora</h4>
        <span className="text-xs font-bold text-slate-500 min-h-[1rem]">
          {hover
            ? `${WEEKDAY_LABELS[hover.w]} ${hover.h}:00 h → ${formatNumber(hover.v)} visitas`
            : peak
              ? `Pico: ${WEEKDAY_LABELS[peak.weekday - 1]} a las ${peak.hour}:00 h`
              : "Sin visitas en este período"}
        </span>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[520px]">
          {grid.map((row, w) => (
            <div key={w} className="flex items-center gap-[2px] mb-[2px]">
              <span className="w-8 shrink-0 text-[10px] font-bold text-slate-500">{WEEKDAY_LABELS[w]}</span>
              {row.map((v, h) => (
                <div
                  key={h}
                  className="flex-1 h-5 rounded-[3px] hover:ring-2 hover:ring-slate-900"
                  style={{ backgroundColor: colorFor(v, max) }}
                  title={`${WEEKDAY_LABELS[w]} ${h}:00 h: ${formatNumber(v)} visitas`}
                  onMouseEnter={() => setHover({ w, h, v })}
                  onMouseLeave={() => setHover(null)}
                />
              ))}
            </div>
          ))}
          <div className="flex items-center gap-[2px] mt-1">
            <span className="w-8 shrink-0" />
            {Array.from({ length: 24 }, (_, h) => (
              <span key={h} className="flex-1 text-center text-[9px] font-bold text-slate-400">
                {h % 3 === 0 ? h : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1 text-[10px] font-bold text-slate-400">
        Menos
        {STEPS.map((c) => (
          <span key={c} className="w-4 h-3 rounded-[3px]" style={{ backgroundColor: c }} />
        ))}
        Más
      </div>
    </section>
  );
}
