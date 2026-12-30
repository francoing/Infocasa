import React from "react";
import { AlertTriangle, CheckCircle2, CircleDashed, HelpCircle, Loader2, RefreshCw, XCircle } from "lucide-react";
import { useGoogleUsage, useIntegrationsHealth } from "@/hooks/useIntegrations";
import { cn } from "@/lib/utils";

const CARD = "bg-white rounded-2xl border border-slate-100 shadow-sm p-5";
const number = (n) => n.toLocaleString("es-AR");
const pesos = (n) => `$${n.toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;

const STATUS = {
  ok: { label: "Funciona", icon: CheckCircle2, className: "text-emerald-700" },
  warning: { label: "Revisar", icon: AlertTriangle, className: "text-amber-700" },
  error: { label: "Con problemas", icon: XCircle, className: "text-red-700" },
  missing: { label: "Sin cargar", icon: CircleDashed, className: "text-slate-500" },
  unverified: { label: "Sin comprobar", icon: HelpCircle, className: "text-slate-500" },
};

const barColor = (percentage) => {
  if (percentage >= 100) return "bg-red-600";
  return percentage >= 80 ? "bg-amber-500" : "bg-emerald-600";
};

function PriceText({ usage }) {
  const { dollar } = usage;
  return (
    <div className="mt-3 space-y-1 text-sm text-slate-600">
      <p>
        Después de las {number(usage.free_limit)} consultas gratis del mes, cada 1.000 consultas cuestan <strong>US$ {number(usage.usd_per_thousand)}</strong>
        {dollar && <>, unos <strong>{pesos(usage.ars_per_thousand)}</strong> argentinos con impuestos</>}.
      </p>
      {dollar ? (
        <p className="text-xs text-slate-500">
          Dólar tarjeta a {pesos(dollar.card)} (oficial {pesos(dollar.official)} más 30% de percepción) más 21% de IVA: {pesos(dollar.with_taxes)} por dólar
          {dollar.updated_at && `, cotización del ${new Date(dollar.updated_at).toLocaleDateString("es-AR")}`}. Es un valor aproximado y no incluye Ingresos Brutos, que cambia según la provincia.
        </p>
      ) : (
        <p className="text-xs text-slate-500">Ahora no pudimos obtener la cotización del dólar para mostrar el precio en pesos.</p>
      )}
    </div>
  );
}

function GoogleUsageCard() {
  const { data: usage, isPending, isError } = useGoogleUsage();
  if (isPending) return <div className={CARD}><Loader2 className="h-5 w-5 animate-spin text-slate-400" aria-label="Cargando" /></div>;
  if (isError) return <p role="alert" className={cn(CARD, "text-sm font-semibold text-red-700")}>No pudimos cargar el consumo de Google Maps.</p>;

  return (
    <section className={CARD} aria-labelledby="google-usage-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="google-usage-title" className="font-bold text-slate-900">Consultas a Google Maps este mes</h3>
        <p className="text-sm font-bold tabular-nums text-slate-700">{number(usage.used)} de {number(usage.free_limit)} gratis ({number(usage.percentage)}%)</p>
      </div>
      <div role="progressbar" aria-labelledby="google-usage-title" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, usage.percentage)}
        className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
        <div className={cn("h-full rounded-full", barColor(usage.percentage))} style={{ width: `${Math.min(100, usage.percentage)}%` }} />
      </div>
      {usage.extra_cost_usd > 0 && (
        <p role="status" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          Pasaste el cupo gratis. Costo estimado hasta hoy: US$ {number(usage.extra_cost_usd)}{usage.extra_cost_ars != null && ` (unos ${pesos(usage.extra_cost_ars)})`}.
        </p>
      )}
      <PriceText usage={usage} />
      <p className="mt-1 text-xs text-slate-500">Cuenta las consultas hechas desde este servidor. El cupo se renueva el día 1.</p>
    </section>
  );
}

function ServiceRow({ service }) {
  const status = STATUS[service.status] ?? STATUS.unverified;
  const Icon = status.icon;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
      <div className="min-w-0">
        <p className="font-bold text-slate-900">{service.name} <span className="text-xs font-semibold text-slate-500">· {service.purpose}</span></p>
        <p className="text-sm text-slate-600">{service.detail}</p>
      </div>
      <span className={cn("inline-flex items-center gap-1.5 text-sm font-bold", status.className)}>
        <Icon className="h-4 w-4" aria-hidden="true" /> {status.label}
      </span>
    </li>
  );
}

function HealthCard() {
  const { data, isFetching, isError, recheck } = useIntegrationsHealth();
  return (
    <section className={CARD} aria-labelledby="health-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 id="health-title" className="font-bold text-slate-900">Estado de las claves</h3>
          <p className="text-xs text-slate-500">
            Las claves nunca se muestran.{data && ` Última revisión: ${new Date(data.checkedAt).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })}`}
          </p>
        </div>
        <button type="button" onClick={recheck} disabled={isFetching}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
          <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} aria-hidden="true" /> {isFetching ? "Revisando…" : "Revisar ahora"}
        </button>
      </div>
      {isError && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">No pudimos revisar las claves. Probá de nuevo.</p>}
      {data && <ul className="mt-2 divide-y divide-slate-100">{data.services.map((s) => <ServiceRow key={s.key} service={s} />)}</ul>}
    </section>
  );
}

/** Admin → Métricas → "Servicios externos" (spec admin/integrations). */
export default function IntegrationsSection() {
  return (
    <div className="space-y-4">
      <GoogleUsageCard />
      <HealthCard />
    </div>
  );
}
