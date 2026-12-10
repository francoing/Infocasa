import { useId } from "react";
import { CalendarDays, Home, KeyRound } from "lucide-react";
import { OPERATION_OPTIONS } from "../search.helpers";
import TextPropertySearch from "./TextPropertySearch";

const quick = [
  ["sale", "Comprar", Home],
  ["rent", "Alquilar", KeyRound],
  ["temporary_rent", "Temporario", CalendarDays],
];
const other = OPERATION_OPTIONS.filter(({ value }) => !quick.some(([key]) => key === value));

function OperationPicker({ sectionId, operation, onOperation }) {
  const label = useId();
  return <div id={sectionId} role="group" aria-labelledby={label} className="min-w-0">
    <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2">
      <h3 id={label} tabIndex={-1} className="text-sm font-bold focus:outline-none">Operación</h3>
      <select aria-label="Otras opciones de operación" value={other.some(({ value }) => value === operation) ? operation : "_quick"}
        onChange={(event) => onOperation(event.target.value)}
        className="min-h-8 max-w-full rounded-md bg-transparent px-1 text-xs font-medium text-slate-600 focus-visible:outline-red-700">
        <option value="_quick" disabled>Otras operaciones</option>
        {other.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}
      </select>
    </div>
    <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
      {quick.map(([value, label, Icon]) => {
        const active = operation === value;
        return <button key={value} type="button" onClick={() => onOperation(active ? "" : value)} aria-pressed={active}
          className={`flex min-h-11 min-w-0 items-center justify-center gap-1 rounded-lg px-1 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-700 sm:gap-1.5 sm:px-2 sm:text-sm ${active ? "bg-primary text-white shadow-sm" : "text-slate-700 hover:bg-white"}`}>
          <Icon size={15} aria-hidden="true" className="hidden shrink-0 min-[375px]:inline" />{label}
        </button>;
      })}
    </div>
  </div>;
}

export default function SearchModeControls({ operationSectionId, operation, onOperation, onProposal, propertyTypes, areaActive }) {
  return <section aria-label="Cómo querés buscar" className="space-y-3 border-b border-slate-200 py-3.5">
    {import.meta.env.VITE_TEXT_SEARCH_ENABLED === "true" && <div className="min-w-0 border-b border-slate-200 pb-3.5">
      <TextPropertySearch embedded propertyTypes={propertyTypes} areaActive={areaActive} onApply={onProposal} />
    </div>}
    <OperationPicker sectionId={operationSectionId} operation={operation ?? ""} onOperation={onOperation} />
  </section>;
}
