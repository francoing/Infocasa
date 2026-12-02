import React from "react";
import { X } from "lucide-react";
import { OPERATION_LABELS, STATUS_LABELS } from "@/hooks/adminMetrics.helpers";

const fieldClass =
  "w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500";

export const EMPTY_PROPERTY_FILTERS = {
  q: "",
  operation: "",
  property_type_id: "",
  zone_id: "",
  province: "",
  city: "",
  agency_id: "",
  publisher_id: "",
  status: "",
};

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1 min-w-0">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
      {children}
    </label>
  );
}

function Select({ value, onChange, placeholder, options }) {
  return (
    <select className={fieldClass} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

const toOptions = (list = []) => list.map((i) => ({ value: String(i.id), label: i.name }));
const fromMap = (keys = [], labels) => keys.map((k) => ({ value: k, label: labels[k] ?? k }));

/**
 * Filtros de propiedades compartidos por "Métricas → Propiedades" y "Moderación Propiedades":
 * texto, operación, tipo, zona, provincia, ciudad, inmobiliaria, publicador y estado.
 * `options` = respuesta de GET /admin/metrics/filters.
 */
export default function PropertyFilterFields({ value, onChange, options }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  const active = Object.values(value).some((v) => v !== "");

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 items-end">
      <div className="col-span-2 md:col-span-3 xl:col-span-2">
        <Field label="Buscar">
          <input
            type="search"
            className={fieldClass}
            placeholder="N° de propiedad, título, publicador o inmobiliaria"
            value={value.q}
            onChange={(e) => set("q")(e.target.value)}
          />
        </Field>
      </div>
      <Field label="Operación">
        <Select value={value.operation} onChange={set("operation")} placeholder="Todas" options={fromMap(options?.operations, OPERATION_LABELS)} />
      </Field>
      <Field label="Tipo">
        <Select value={value.property_type_id} onChange={set("property_type_id")} placeholder="Todos" options={toOptions(options?.property_types)} />
      </Field>
      <Field label="Zona">
        <Select value={value.zone_id} onChange={set("zone_id")} placeholder="Todas" options={toOptions(options?.zones)} />
      </Field>
      <Field label="Provincia">
        <Select
          value={value.province}
          onChange={set("province")}
          placeholder="Todas"
          options={(options?.provinces ?? []).map((p) => ({ value: p, label: p }))}
        />
      </Field>
      <Field label="Ciudad">
        <input type="text" className={fieldClass} placeholder="Ej: Yerba Buena" value={value.city} onChange={(e) => set("city")(e.target.value)} />
      </Field>
      <Field label="Inmobiliaria">
        <Select value={value.agency_id} onChange={set("agency_id")} placeholder="Todas" options={toOptions(options?.agencies)} />
      </Field>
      <Field label="Publicador">
        <Select value={value.publisher_id} onChange={set("publisher_id")} placeholder="Todos" options={toOptions(options?.publishers)} />
      </Field>
      <Field label="Estado">
        <Select value={value.status} onChange={set("status")} placeholder="Todos" options={fromMap(options?.statuses, STATUS_LABELS)} />
      </Field>
      {active && (
        <button
          type="button"
          onClick={() => onChange(EMPTY_PROPERTY_FILTERS)}
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
        >
          <X className="w-3.5 h-3.5" /> Limpiar filtros
        </button>
      )}
    </div>
  );
}
