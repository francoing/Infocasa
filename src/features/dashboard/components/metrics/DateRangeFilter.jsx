import React from "react";
import { DATE_PRESETS, presetRange } from "@/hooks/adminMetrics.helpers";
import { cn } from "@/lib/utils";

const inputClass =
  "px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500";

/** Rango de fechas: atajos (7/30/90 días) + desde/hasta. `value` = { from, to }. */
export default function DateRangeFilter({ value, onChange }) {
  const activePreset = DATE_PRESETS.find((p) => {
    const r = presetRange(p.days);
    return r.from === value.from && r.to === value.to;
  });

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Período">
        {DATE_PRESETS.map((p) => (
          <button
            key={p.days}
            type="button"
            onClick={() => onChange(presetRange(p.days))}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
              activePreset?.days === p.days ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Desde</span>
        <input type="date" className={inputClass} value={value.from} max={value.to} onChange={(e) => e.target.value && onChange({ ...value, from: e.target.value })} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hasta</span>
        <input type="date" className={inputClass} value={value.to} min={value.from} onChange={(e) => e.target.value && onChange({ ...value, to: e.target.value })} />
      </label>
    </div>
  );
}
