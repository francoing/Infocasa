import React, { useId, useMemo } from "react";
import TerritorySearch from "../../explore/components/TerritorySearch";
import { indexTerritory, territoryAreaToken } from "../../explore/components/noaTerritory.helpers";
import { inventoryPlaces, localityAreaToken, locationMatches } from "../marketplaceLocation.helpers";
import { departmentOption, deriveLocationOptions, CONDITION_OPTIONS, OPERATION_OPTIONS } from "../search.helpers";
import { useNoaManifest, useNoaPlaceSearch } from "../../../hooks/useNoaCatalog";

const control = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700";
const labelClass = "flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-slate-700";

function SelectField({ label, value, change, options, disabled }) {
  const id = useId();
  return <label htmlFor={id} className={labelClass}>
    {label}
    <select id={id} value={value ?? ""} disabled={disabled} onChange={(event) => change(event.target.value)}
      className={`${control} disabled:bg-slate-50 disabled:text-slate-500`}>
      {options.map(({ value: itemValue, label: itemLabel }) => <option key={itemValue} value={itemValue}>{itemLabel}</option>)}
    </select>
  </label>;
}

function InputField({ label, value, change, type = "text", min, step, maxLength, placeholder }) {
  const id = useId();
  return <label htmlFor={id} className={labelClass}>
    {label}
    <input id={id} type={type} min={min} step={step} maxLength={maxLength} placeholder={placeholder} value={value ?? ""} className={control}
      onChange={(event) => change(event.target.value)} />
  </label>;
}

const option = (value, label) => ({ value, label });
const stringOptions = (values, all) => [option("", all), ...values.map((value) => option(value, value))];
const recordOptions = (values, all) => [option("", all), ...values.map(({ id, name }) => option(id, name))];
const bind = (form, setField, name) => ({ value: form[name], change: (value) => setField(name, value) });

function MinimumField({ label, value, change, max = 5 }) {
  const numbers = Array.from({ length: max }, (_, i) => i + 1);
  const selected = Number(value);
  if (value !== "" && value != null && Number.isInteger(selected) && selected >= 0 && !numbers.includes(selected)) {
    numbers.push(selected);
  }
  return <SelectField label={label} value={value} change={change}
    options={[option("", "Cualquiera"), ...numbers.map((number) => option(number, number === max ? `${number}+` : number))]} />;
}

const localityKinds = ["locality"];
const neighborhoodKinds = ["neighborhood"];

function applyLocation(setField, place, token) {
  const [lng, lat] = place.point ?? [];
  setField("province", token ? "" : place.provinceName || "");
  setField("department", token ? "" : place.departmentName || "");
  setField("location", token ? "" : (place.kind === "neighborhood" ? place.localityName : place.name));
  setField("neighborhood", !token && place.kind === "neighborhood" ? place.name : "");
  setField("areaToken", token);
  setField("lat", lat);
  setField("lng", lng);
  setField("bbox", place.bounds);
}

function NeighborhoodField({ catalog, scope, cityName, areaPlace, legacyName, onPick, onClear }) {
  const neighborhoods = catalog.filter((place) => place.kind === "neighborhood"
    && locationMatches(place, { ...scope, location: cityName }));
  const name = areaPlace?.kind === "neighborhood" ? areaPlace.name : legacyName;
  return <div className={`${labelClass} col-span-full sm:col-span-1`}>
    <span>Barrio</span>
    <TerritorySearch indexedPlaces={neighborhoods} kinds={neighborhoodKinds} selected={name ? { name } : null}
      label="Barrio" placeholder="Buscá un barrio" clearLabel="Quitar barrio seleccionado"
      onPick={onPick} onClear={onClear} inline selectionOnly />
  </div>;
}

function LocationFields({ form, setField, locations }) {
  const manifest = useNoaManifest();
  const { places, loading, error } = useNoaPlaceSearch(manifest.data, true);
  const official = { provinces: manifest.data?.provinces ?? [], departments: places.filter((place) => place.kind === "department") };
  const catalog = useMemo(() => indexTerritory(manifest.data?.provinces ?? [], places, inventoryPlaces(locations)),
    [manifest.data, places, locations]);
  const areaPlace = catalog.find((place) => form.areaToken && territoryAreaToken(place) === form.areaToken);
  const cityName = form.location || (areaPlace?.kind === "locality" ? areaPlace.name : areaPlace?.localityName);
  const province = form.province || areaPlace?.provinceName || "";
  const department = form.department || areaPlace?.departmentName || "";
  const scope = { province, department };
  const { provinces, departments } = deriveLocationOptions(locations, province, official);
  const selected = departmentOption(departments, department, province);
  const departmentValue = selected?.key || (department ? "previous" : "");
  const cities = catalog.filter((place) => place.kind === "locality" && locationMatches(place, scope));
  const changeScope = (province, department) => {
    setField("province", province);
    setField("department", department);
    setField("location", "");
    setField("neighborhood", "");
    setField("areaToken", "");
    setField("lat", null);
    setField("lng", null);
    setField("bbox", null);
  };
  const changeCityText = (value) => {
    setField("province", province);
    setField("department", department);
    setField("location", value);
    setField("neighborhood", "");
    setField("areaToken", "");
    setField("lat", null);
    setField("lng", null);
    setField("bbox", null);
  };
  return <>
    <SelectField label="Provincia" value={province} change={(value) => changeScope(value, "")}
      options={stringOptions(provinces, "Todas las provincias")} />
    <SelectField label="Departamento / Partido" value={departmentValue}
      change={(key) => {
        const place = departments.find((item) => item.key === key);
        changeScope(place?.province || province, place?.name || "");
      }} options={[
        option("", "Todos los departamentos"),
        ...(departmentValue === "previous" ? [option("previous", department)] : []),
        ...departments.map((item) => option(item.key, province || !item.province ? item.name : `${item.name} · ${item.province}`)),
      ]} />
    {loading && !manifest.isError && <p role="status" className="col-span-full text-xs text-slate-500">Cargando ubicaciones…</p>}
    {(error || manifest.isError) && <p role="status" className="col-span-full text-xs text-rose-800">No se pudo cargar todo el catálogo territorial.</p>}
    <div className={labelClass}>
      <span>Ciudad / Ubicación</span>
      <TerritorySearch indexedPlaces={cities} kinds={localityKinds}
        label="Ciudad / Ubicación" placeholder="Ej. San Miguel de Tucumán" selected={cityName ? { name: cityName } : null}
        onTextChange={changeCityText} onClear={() => changeCityText("")}
        onPick={(place) => applyLocation(setField, place, localityAreaToken(place, locations))} inline resolveOnBlur />
    </div>
    <NeighborhoodField catalog={catalog} scope={scope} cityName={cityName} areaPlace={areaPlace} legacyName={form.neighborhood}
      onPick={(place) => applyLocation(setField, place, territoryAreaToken(place))}
      onClear={() => {
        if (areaPlace?.kind === "neighborhood") {
          const city = cities.find((item) => item.id === areaPlace.locality);
          if (city) applyLocation(setField, city, localityAreaToken(city, locations));
          else changeCityText(cityName || "");
        } else setField("neighborhood", "");
      }} />
  </>;
}

function PropertyFields({ form, setField, propertyTypes }) {
  const legacyType = propertyTypes.find((type) => type.name?.toLowerCase() === form.type?.toLowerCase());
  return <>
    <SelectField label="Operación" {...bind(form, setField, "operation")} options={OPERATION_OPTIONS} />
    <SelectField label="Tipo de propiedad" {...bind(form, setField, "propertyTypeId")}
      value={form.propertyTypeId || legacyType?.id || ""} options={recordOptions(propertyTypes, "Todos los tipos")} />
    <MinimumField label="Ambientes (mín.)" {...bind(form, setField, "roomsMin")} />
    <InputField label="Ambientes (máx.)" type="number" min={form.roomsMin || 0} {...bind(form, setField, "roomsMax")} />
    <MinimumField label="Dormitorios (mín.)" {...bind(form, setField, "bedroomsMin")} />
    <InputField label="Dormitorios (máx.)" type="number" min={form.bedroomsMin || 0} {...bind(form, setField, "bedroomsMax")} />
    <MinimumField label="Cocheras (mín.)" max={3} {...bind(form, setField, "parkingMin")} />
  </>;
}

const amenityLabels = { balcon: "Balcón", apto_credito: "Apto crédito", calefaccion: "Calefacción", sum: "SUM" };

function AmenitiesField({ selected, features, onChange }) {
  const names = [...new Set([...features.map(({ name }) => name), ...selected])].filter(Boolean).sort((a, b) => a.localeCompare(b, "es"));
  if (!names.length) return null;
  return <details className="col-span-full rounded-xl border border-slate-200">
    <summary className="cursor-pointer rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 focus-visible:outline-red-700">
      Comodidades{selected.length > 0 && ` · ${selected.length}`}
    </summary>
    <div className="grid grid-cols-2 gap-2 border-t border-slate-200 p-2.5">
      {names.map((name) => <label key={name} className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-700 hover:bg-slate-50">
        <input type="checkbox" checked={selected.includes(name)} className="h-4 w-4 shrink-0 accent-red-700"
          onChange={(event) => onChange(event.target.checked ? [...selected, name] : selected.filter((value) => value !== name))} />
        <span className="min-w-0 break-words first-letter:uppercase">{amenityLabels[name] ?? name.replaceAll("_", " ")}</span>
      </label>)}
    </div>
  </details>;
}

function ExtraFields({ form, setField, agencies, availableFeatures }) {
  return <>
    <SelectField label="Condición" {...bind(form, setField, "condition")} options={CONDITION_OPTIONS} />
    <SelectField label="Inmobiliaria" {...bind(form, setField, "agencyId")} options={recordOptions(agencies, "Todas las inmobiliarias")} />
    {[["petsAllowed", "Acepta mascotas"], ["professionalUse", "Apto uso profesional"]].map(([key, label]) => (
      <label key={key} className="flex min-h-11 items-center gap-3 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700">
        <input type="checkbox" checked={Boolean(form[key])} onChange={(event) => setField(key, event.target.checked)}
          className="h-5 w-5 accent-red-700 focus-visible:outline-red-700" />
        {label}
      </label>
    ))}
    <AmenitiesField selected={form.features ?? []} features={availableFeatures} onChange={(value) => setField("features", value)} />
  </>;
}

export default function SearchFilterFields({ group, form, setField, agencies, propertyTypes, locations,
  availableFeatures = [], stacked = false, compact = false }) {
  const layout = compact ? "grid min-w-0 grid-cols-2 gap-3" : "grid gap-4 sm:grid-cols-2";
  return (
    <div className={stacked ? "grid min-w-0 grid-cols-1 gap-3" : layout}>
      {group === "property" && <PropertyFields form={form} setField={setField} propertyTypes={propertyTypes} />}
      {group === "location" && <LocationFields form={form} setField={setField} locations={locations} />}
      {group === "price" && <>
        <div className={compact ? "col-span-2" : stacked ? undefined : "sm:col-span-2"}>
          <SelectField label="Moneda" {...bind(form, setField, "currency")}
            options={[option("", "Todas las monedas"), option("USD", "USD (dólares)"), option("ARS", "ARS (pesos)")]} />
        </div>
        <InputField label="Precio mínimo" type="number" min={0} step="any" placeholder="Mín" {...bind(form, setField, "minPrice")} />
        <InputField label="Precio máximo" type="number" min={form.minPrice || 0} step="any" placeholder="Máx" {...bind(form, setField, "maxPrice")} />
      </>}
      {group === "extras" && <ExtraFields form={form} setField={setField} agencies={agencies} availableFeatures={availableFeatures} />}
    </div>
  );
}
