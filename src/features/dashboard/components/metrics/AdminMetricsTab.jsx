import React, { useState } from "react";
import { BarChart3, Building2 } from "lucide-react";
import { presetRange } from "@/hooks/adminMetrics.helpers";
import { useMetricFilterOptions } from "@/hooks/useAdminMetrics";
import { cn } from "@/lib/utils";
import DateRangeFilter from "./DateRangeFilter";
import TrafficSection from "./TrafficSection";
import PropertyMetricsSection from "./PropertyMetricsSection";

const SECTIONS = [
  { id: "traffic", label: "Tráfico del sitio", icon: BarChart3 },
  { id: "properties", label: "Propiedades y contactos", icon: Building2 },
];

/** Pestaña admin "Métricas": tráfico (quién, cuándo, desde dónde) y propiedades (vistas, contactos, conversión). */
export default function AdminMetricsTab() {
  const [section, setSection] = useState("traffic");
  const [range, setRange] = useState(() => presetRange(30));
  const options = useMetricFilterOptions();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex rounded-xl bg-white border border-slate-100 shadow-sm p-1" role="tablist">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={section === id}
              onClick={() => setSection(id)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
                section === id ? "bg-slate-900 text-white" : "text-slate-500 hover:text-slate-900"
              )}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
        <DateRangeFilter value={range} onChange={setRange} />
      </div>

      <p className="text-[11px] text-slate-500">
        Horarios de Argentina. Se cuentan las visitas desde la versión 1.7 (sin admins ni páginas privadas); las vistas de propiedades incluyen el historial anterior.
      </p>

      {section === "traffic" ? (
        <TrafficSection range={range} options={options.data} />
      ) : (
        <PropertyMetricsSection range={range} options={options.data} />
      )}
    </div>
  );
}
