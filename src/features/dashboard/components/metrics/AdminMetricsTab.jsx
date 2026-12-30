import React, { useState } from "react";
import { BarChart3, Building2, FileText, Plug, Users } from "lucide-react";
import { presetRange } from "@/hooks/adminMetrics.helpers";
import { useMetricFilterOptions } from "@/hooks/useAdminMetrics";
import { cn } from "@/lib/utils";
import DateRangeFilter from "./DateRangeFilter";
import TrafficSection from "./TrafficSection";
import PropertyMetricsSection from "./PropertyMetricsSection";
import PublishersSection from "./PublishersSection";
import ReportsSection from "./ReportsSection";
import IntegrationsSection from "./IntegrationsSection";

const SECTIONS = [
  { id: "traffic", label: "Tráfico del sitio", icon: BarChart3 },
  { id: "properties", label: "Propiedades y contactos", icon: Building2 },
  { id: "publishers", label: "Inmobiliarias", icon: Users },
  { id: "reports", label: "Reportes", icon: FileText },
  { id: "integrations", label: "Servicios externos", icon: Plug },
];

const SECTION_COMPONENTS = { traffic: TrafficSection, properties: PropertyMetricsSection, publishers: PublishersSection };

/**
 * Pestaña admin "Métricas": tráfico (quién, cuándo, desde dónde), propiedades (vistas, contactos,
 * conversión), inmobiliarias (valor que les damos) y reportes por período con CSV.
 */
export default function AdminMetricsTab() {
  const [section, setSection] = useState("traffic");
  const [range, setRange] = useState(() => presetRange(30));
  const options = useMetricFilterOptions();
  const Section = SECTION_COMPONENTS[section] ?? TrafficSection;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap rounded-xl bg-white border border-slate-100 shadow-sm p-1" role="tablist">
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
        {SECTION_COMPONENTS[section] && <DateRangeFilter value={range} onChange={setRange} />}
      </div>

      {section !== "integrations" && <p className="text-[11px] text-slate-500">
        Horarios de Argentina. Se cuentan las visitas desde la versión 1.7 (sin admins ni páginas privadas); las vistas de propiedades incluyen el historial anterior.
      </p>}

      {section === "integrations" ? (
        <IntegrationsSection />
      ) : section === "reports" ? (
        <ReportsSection options={options.data} />
      ) : (
        <Section range={range} options={options.data} />
      )}
    </div>
  );
}
