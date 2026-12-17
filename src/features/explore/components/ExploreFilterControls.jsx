import React from "react";
import { ChevronDown, SlidersHorizontal, Tag } from "lucide-react";
import { OPERATION_OPTIONS } from "../../search/search.helpers";
import { countFilters, filterGroups, filterGroupLabel } from "../../search/components/searchFilterGroups";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";
const operationGroup = { id: "operation", label: "Operación", icon: Tag, fields: ["operation"] };
const shortcuts = [
  operationGroup,
  ...["property", "price", "extras"].map((id) => {
    const group = filterGroups.find((item) => item.id === id);
    return id === "property" ? { ...group, fields: group.fields.filter((field) => field !== "operation") } : group;
  }),
];

export default function ExploreFilterControls({ applied, propertyTypes, trail, summary, open, dialogId, isOpen, total }) {
  return <section aria-label="Filtros de búsqueda" className="min-w-0">
    <div role="group" aria-label="Accesos rápidos a los filtros" className="explore-map-collapsible grid grid-cols-2 gap-2 px-3 pb-2 pt-2 sm:px-4">
      {shortcuts.map((group) => {
        const count = countFilters(group.fields, applied);
        const value = group.id === "operation"
          ? OPERATION_OPTIONS.find(({ value }) => value && value === applied.operation)?.label
          : filterGroupLabel(group, group.id === "property" ? { ...applied, operation: "" } : applied, propertyTypes);
        const selected = value && value !== group.label ? value : count > 0 ? `${count} ${count === 1 ? "activo" : "activos"}` : "";
        return <button key={group.id} type="button" onClick={() => open(group.id)}
          aria-haspopup="dialog" aria-controls={dialogId} aria-label={selected ? `${group.label}: ${selected}` : group.label}
          title={selected ? `${group.label}: ${selected}` : undefined}
          className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-lg border px-2 text-left text-xs font-semibold transition-colors sm:gap-2 sm:px-2.5 sm:text-sm ${focus} ${count ? "border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"}`}>
          <group.icon size={15} aria-hidden="true" className="hidden shrink-0 min-[380px]:inline" />
          <span className="min-w-0 grow py-1">
            <span className="block truncate">{group.label}</span>
            {selected && <span className="block truncate text-[0.68rem] font-normal leading-tight">{selected}</span>}
          </span>
          <ChevronDown size={13} aria-hidden="true" className="shrink-0 opacity-75" />
        </button>;
      })}
    </div>
    {trail && <div className="explore-map-collapsible px-3 pb-2 sm:px-4">{trail}</div>}
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-y border-slate-200 bg-white px-3 py-2 sm:px-4">
      {summary}
      <button type="button" onClick={() => open()}
        aria-haspopup="dialog" aria-controls={dialogId} aria-expanded={isOpen}
        className={`ml-auto inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-blue-700 px-3 text-xs font-bold text-white hover:bg-blue-800 ${focus}`}>
        <SlidersHorizontal size={16} aria-hidden="true" /> Todos los filtros
        {total > 0 && <span aria-label={`${total} filtros activos`} className="rounded-full bg-white/20 px-1.5 tabular-nums">{total}</span>}
      </button>
    </div>
  </section>;
}
