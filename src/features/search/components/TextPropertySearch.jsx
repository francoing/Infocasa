import { useId, useState } from "react";
import { ArrowRight, ChevronDown, MapPin, Mic, Search, Sparkles, Square } from "lucide-react";
import { Link } from "react-router-dom";
import { usePropertyDictation } from "../../../hooks/usePropertyDictation";
import { useTextSearch } from "../../../hooks/useTextSearch";
import { CONDITION_OPTIONS, OPERATION_OPTIONS, searchViewUrl } from "../search.helpers";
import { filtersFromText } from "../textSearch.helpers";

const number = new Intl.NumberFormat("es-AR");
const fieldLabels = {
  currency: "Moneda", minPrice: "Precio desde", maxPrice: "Precio hasta",
  roomsMin: "Ambientes desde", roomsMax: "Ambientes hasta",
  bedroomsMin: "Dormitorios desde", bedroomsMax: "Dormitorios hasta",
  parkingMin: "Cocheras desde", province: "Provincia", location: "Localidad", neighborhood: "Barrio",
};
const numericFields = new Set(["minPrice", "maxPrice", "roomsMin", "roomsMax", "bedroomsMin", "bedroomsMax", "parkingMin"]);
const compactAction = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed";
const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-50";

function proposalLabels(filters, propertyTypes) {
  const { operation, propertyTypeId, condition, petsAllowed, professionalUse, features = [], ...rest } = filters;
  return [
    OPERATION_OPTIONS.find(({ value }) => value === operation)?.label,
    propertyTypes.find(({ id }) => String(id) === propertyTypeId)?.name,
    CONDITION_OPTIONS.find(({ value }) => value === condition)?.label,
    petsAllowed && "Acepta mascotas",
    professionalUse && "Apto uso profesional",
    ...features.map((feature) => feature.replaceAll("_", " ")),
    ...Object.entries(rest).filter(([key]) => key in fieldLabels).flatMap(([key, value]) => {
      if (rest.roomsMin && rest.roomsMin === rest.roomsMax) {
        if (key === "roomsMax") return [];
        if (key === "roomsMin") return [`${value} ${Number(value) === 1 ? "ambiente" : "ambientes"}`];
      }
      return [`${fieldLabels[key]} · ${numericFields.has(key) ? number.format(Number(value)) : value}`];
    }),
  ].filter(Boolean);
}

function DictationButton({ compact, busy, voice, onStart }) {
  if (!voice.supported) return null;
  const dictating = voice.phase !== "idle";
  const handleClick = () => {
    if (dictating) { voice.stop(); return; }
    onStart();
  };
  return (
    <button type="button" aria-pressed={dictating}
      disabled={busy || voice.phase === "stopping"}
      onClick={handleClick}
      className={compact
        ? `${compactAction} flex-[1_1_8.5rem] border border-slate-300 bg-white text-slate-800 hover:border-blue-200 hover:bg-blue-50 aria-pressed:border-blue-200 aria-pressed:bg-blue-50 aria-pressed:text-blue-800 disabled:opacity-60`
        : "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-stone-100 focus-visible:outline-blue-700 aria-pressed:bg-blue-50 aria-pressed:text-blue-700"} title={dictating ? "Terminar y buscar" : "Dictar búsqueda"}>
      {dictating ? <Square size={16} aria-hidden="true" className="shrink-0" /> : <Mic size={18} aria-hidden="true" className="shrink-0" />}
      <span className={compact ? undefined : "sr-only"}>{dictating ? "Terminar y buscar" : "Dictar búsqueda"}</span>
    </button>
  );
}

function DictationStatus({ compact, voice }) {
  return (
    <p role="status" className={`text-sm text-slate-700 empty:hidden ${compact ? "mt-2" : ""}`}>
      {voice.phase === "starting" ? "Activando el micrófono…"
        : voice.phase === "listening" ? "Escuchando…"
        : voice.phase === "stopping" ? "Terminando el dictado…"
        : voice.supported ? voice.notice : "El dictado no está disponible en este navegador. Podés escribir tu búsqueda."}
    </p>
  );
}

function SearchInputForm({ compact, inputId, text, busy, voice, canSearch, interpret, onChange, onDictate }) {
  const dictating = voice.phase !== "idle";
  const Input = compact ? "textarea" : "input";
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (canSearch) interpret(text); }} aria-busy={busy}>
      <label id={`${inputId}-label`} htmlFor={inputId} className={compact ? "flex items-center gap-2 text-lg font-extrabold leading-snug text-slate-900" : "sr-only"}>
        {compact ? "¿Qué propiedad buscás?" : <><Sparkles size={16} aria-hidden="true" className="text-blue-700" /> Buscar con IA</>}
      </label>
      {compact && <p className="mt-1 text-sm text-slate-600">{voice.supported ? "Escribí o dictá lo que buscás." : "Escribí lo que buscás."}</p>}
      <div className={compact ? "" : "flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-white px-1 focus-within:border-blue-700 focus-within:ring-1 focus-within:ring-blue-700"}>
      <div className={compact ? "mt-3" : "min-w-0 flex-1"}>
        <Input rows={compact ? 2 : undefined} id={inputId} value={text} maxLength={400} minLength={3} required disabled={busy} readOnly={dictating}
          onChange={(event) => onChange(event.target.value)}
          placeholder={compact ? "Ej. Dos dormitorios en Barrio Norte, San Miguel de Tucumán" : "Ej. Casa con patio en Yerba Buena"}
          className={compact
            ? "block min-h-[4.5rem] w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base leading-6 text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:text-sm"
            : "block w-full bg-transparent px-2 py-2 text-base text-slate-900 outline-none placeholder:text-slate-500 sm:text-sm"} />
      </div>
      <div className={compact ? "mt-3 flex flex-wrap gap-2" : "flex shrink-0 items-center gap-1"}>
        <DictationButton compact={compact} busy={busy} voice={voice}
          onStart={() => { onDictate(); voice.start(text, onChange, interpret); }} />
        <button type="submit" disabled={!canSearch}
          className={compact
            ? `${compactAction} flex-[1.2_1_10rem] bg-blue-700 text-white enabled:hover:bg-blue-800 disabled:bg-blue-50 disabled:text-blue-800`
            : "inline-flex h-9 w-10 items-center justify-center rounded-md bg-blue-700 text-white enabled:hover:bg-blue-800 focus-visible:outline-blue-700 disabled:bg-stone-100 disabled:text-slate-500"} title="Buscar propiedades">
          <Search size={16} aria-hidden="true" className="shrink-0" /> <span className={compact ? undefined : "sr-only"}>{busy ? "Interpretando…" : "Buscar propiedades"}</span>
        </button>
      </div>
      </div>
      <DictationStatus compact={compact} voice={voice} />
      {text.length > 400 && <p role="alert" className="text-sm text-rose-800">Acortá tu consulta a 400 caracteres para buscar.</p>}
    </form>
  );
}

function NeighborhoodPicker({ query, candidates, onPick, onEdit }) {
  const [selected, setSelected] = useState("");
  const id = useId();
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      if (selected !== "") onPick(candidates[Number(selected)]);
    }}>
      <h3 className="text-balance text-base font-bold leading-snug text-slate-900">No estamos seguros del lugar que estás buscando</h3>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p title={query} className="min-w-0 truncate text-sm text-slate-600">Tu búsqueda: {query}</p>
        <button type="button" onClick={onEdit} className="shrink-0 rounded px-1 py-2 text-xs font-semibold text-blue-700 hover:underline focus-visible:outline-blue-700">Editar búsqueda</button>
      </div>
      <div className="relative mt-2">
        <label htmlFor={id} className="sr-only">Seleccioná un barrio</label>
        <MapPin size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-700" />
        <select id={id} autoFocus required value={selected} onChange={(event) => setSelected(event.target.value)}
          className="h-11 w-full min-w-0 appearance-none truncate rounded-xl border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-900 focus-visible:outline-blue-700">
          <option value="" disabled>Seleccioná un barrio</option>
          {candidates.map((place, index) => <option key={JSON.stringify(place)} value={index}>
            {place.neighborhood} · {place.city}, {place.province}
          </option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>
      <button type="submit" disabled={selected === ""} className={`${compactAction} mt-2 w-full bg-blue-700 text-white enabled:hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-500`}>
        Ver propiedades <ArrowRight size={15} aria-hidden="true" />
      </button>
    </form>
  );
}

function handleSearchResponse(data, { onApply, setProposal, setError, unavailable }) {
  if (!data?.filters || typeof data.filters !== "object" || typeof data.needs_clarification !== "boolean") {
    setError(unavailable);
    return;
  }
  const filters = filtersFromText(data.filters);
  const locationUnresolved = data.clarification === "ambiguous_location" || data.candidates?.length > 0;
  if (!locationUnresolved && Object.keys(filters).length > 0) {
    onApply(filters);
    return;
  }
  setProposal({ filters, clarification: data.clarification, candidates: data.candidates ?? [] });
}

function ProposalFeedback({ compact, proposal, labels, ambiguousLocation, areaActive, typeUnknown, onApply, onDismiss }) {
  return (
    <div className="mt-3 border-t border-slate-200 pt-2">
      <div aria-live="polite">
        {labels.length > 0 && <ul aria-label="Filtros propuestos" className="flex flex-wrap gap-2">
          {labels.map((label) => <li key={label} className={`rounded-full px-3 py-1 text-xs font-bold ${compact ? "bg-slate-100 text-slate-800" : "bg-amber-50 text-stone-800"}`}>{label}</li>)}
        </ul>}
        <p className={`mt-2 text-sm ${compact ? "font-semibold text-slate-800" : "text-amber-900"}`}>
          {ambiguousLocation ? "Hay varios lugares con ese nombre. Indicá la ciudad y la provincia."
            : labels.length ? "Pudimos interpretar parte de la consulta. Revisá los filtros sugeridos o reformulá el pedido."
            : "Agregá algún detalle, como la operación, el tipo de inmueble o la localidad."}
        </p>
        {typeUnknown && <p className="mt-2 text-sm text-slate-600">No pudimos mostrar el tipo de inmueble. Podés seleccionarlo en los filtros.</p>}
        {!ambiguousLocation && areaActive && labels.length > 0 && <p className="mt-2 text-sm text-slate-600">Los filtros se aplicarán dentro del área activa.</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {!compact && !ambiguousLocation && labels.length > 0 && !typeUnknown && <button type="button" className={`${action} bg-blue-700 text-white hover:bg-blue-800`}
          onClick={() => onApply(proposal.filters)}>Aplicar filtros sugeridos</button>}
        <button type="button" className="text-xs font-semibold text-slate-600 underline underline-offset-2 hover:text-blue-700"
          onClick={onDismiss}>Descartar sugerencia</button>
      </div>
    </div>
  );
}

function MarketplaceLink({ proposal, typeUnknown, labels, ambiguousLocation }) {
  return (
    <Link to={searchViewUrl("/search", proposal && !typeUnknown ? proposal.filters : {})}
      className="mt-3 flex min-h-11 w-full items-center justify-between gap-3 border-t border-slate-200 pt-2 text-sm font-bold text-blue-700 underline-offset-4 hover:underline focus-visible:outline-blue-700">
      {typeUnknown || !labels.length ? "Ver todas las propiedades en Marketplace"
        : ambiguousLocation ? "Ver en Marketplace sin filtrar por barrio"
        : "Ver en Marketplace con estos filtros"}
      <ArrowRight size={17} aria-hidden="true" className="shrink-0" />
    </Link>
  );
}

export default function TextPropertySearch({ compact = false, propertyTypes, areaActive, onApply }) {
  const inputId = useId();
  const [text, setText] = useState("");
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState("");
  const { isPending: busy, mutate } = useTextSearch();
  const voice = usePropertyDictation();
  const dictating = voice.phase !== "idle";
  const canSearch = !busy && !dictating && text.trim().length >= 3 && text.length <= 400;
  const labels = proposal ? proposalLabels(proposal.filters, propertyTypes) : [];
  const ambiguousLocation = proposal?.clarification === "ambiguous_location";
  const typeUnknown = proposal?.filters.propertyTypeId
    && !propertyTypes.some(({ id }) => String(id) === proposal.filters.propertyTypeId);

  function clearFeedback() {
    setProposal(null);
    setError("");
  }

  function interpret(query) {
    if (busy || query.length > 400) return;
    if (query.trim().length < 3) {
      setError("Agregá algún detalle para poder buscar.");
      return;
    }
    voice.clearNotice();
    setProposal(null);
    setError("");
    const unavailable = "La búsqueda por texto no está disponible en este momento. Podés volver a intentar o usar los filtros.";
    mutate(query.trim(), {
      onSuccess: (data) => handleSearchResponse(data, { onApply, setProposal, setError, unavailable }),
      onError(failure) {
        setError(failure.status === 429
          ? "Hiciste varias consultas seguidas. Probá de nuevo en un minuto."
          : unavailable);
      },
    });
  }

  const choosingNeighborhood = proposal?.candidates.length > 0 && !typeUnknown;
  return (
    <section className="min-w-0" aria-label={choosingNeighborhood ? "Elegir barrio" : undefined} aria-labelledby={choosingNeighborhood ? undefined : `${inputId}-label`}>
      {choosingNeighborhood ? (
        <NeighborhoodPicker query={text} candidates={proposal.candidates}
          onEdit={() => { setProposal(null); requestAnimationFrame(() => document.getElementById(inputId)?.focus()); }}
          onPick={(place) => { onApply({ ...proposal.filters, ...filtersFromText(place) }); setProposal(null); }} />
      ) : <SearchInputForm compact={compact} inputId={inputId} text={text} busy={busy} voice={voice} canSearch={canSearch}
        interpret={interpret} onDictate={clearFeedback}
        onChange={(value) => { setText(value); clearFeedback(); voice.clearNotice(); }} />}
      {busy && <p role="status" className="sr-only">Interpretando la consulta…</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}
      {proposal && !choosingNeighborhood && <ProposalFeedback compact={compact} proposal={proposal}
        labels={labels} ambiguousLocation={ambiguousLocation} areaActive={areaActive} typeUnknown={typeUnknown}
        onApply={(filters) => { onApply(filters); setProposal(null); }} onDismiss={() => setProposal(null)} />}
      {compact && <MarketplaceLink proposal={proposal} typeUnknown={typeUnknown} labels={labels} ambiguousLocation={ambiguousLocation} />}
    </section>
  );
}

