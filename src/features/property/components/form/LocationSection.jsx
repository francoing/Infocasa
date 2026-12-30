import React, { useId, useMemo } from "react";
import { propertyLocationLabel, resolvePropertyLocation } from "../../propertyForm.helpers";
import { distanceLabel, hasPin, searchArea } from "../../propertyLocation.helpers";
import { CheckCircle2, MapPin } from "lucide-react";
import MapLocationSelector from "../MapLocationSelector";
import GooglePinCheck from "./GooglePinCheck";

const LABEL = "text-xs font-black text-slate-400 uppercase tracking-widest ml-1";
const SELECT = "w-full px-6 py-4 rounded-2xl border border-slate-200 focus:border-blue-600 outline-none font-bold bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors";
const INPUT = "w-full px-6 py-4 rounded-2xl border border-slate-200 focus:border-blue-600 outline-none font-bold bg-white transition-colors";

export default function LocationSection({
  formData, handleChange,
  selectedProvince, onProvinceChange, selectedDepartment, onDepartmentChange,
  provinces, departments, filteredLocations, onMapLocationChange, onConfirmPin,
}) {
  const locationInputId = `property-location-${useId().replaceAll(":", "")}`;
  const suggestions = useMemo(() => selectedDepartment
    ? [...new Set(filteredLocations.map(propertyLocationLabel).filter(Boolean))]
    : [], [filteredLocations, selectedDepartment]);
  const hasCoords = hasPin(formData);
  // Google encontró la dirección lejos del pin guardado (deja de avisar al tocar el lugar).
  const toReview = formData.location_review_m != null && !formData.location_touched && !formData.location_confirmed;

  // Ciudad donde se busca la dirección y adonde se encuadra el mapa.
  const area = useMemo(() => {
    if (!selectedProvince || !selectedDepartment) return { city: "", lat: null, lng: null };
    const chosen = formData.neighborhood ? resolvePropertyLocation(filteredLocations, formData.neighborhood).location : null;
    return searchArea(filteredLocations, selectedProvince, selectedDepartment, chosen);
  }, [selectedProvince, selectedDepartment, filteredLocations, formData.neighborhood]);

  return (
    <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <MapPin className="w-5 h-5 text-blue-600" />
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Ubicación y Dirección</h3>
      </div>

      <div className="space-y-4">
        {/* 1. PROVINCIA */}
        <div>
          <label className={LABEL}>1. Provincia</label>
          <select 
            required 
            value={selectedProvince} 
            onChange={onProvinceChange} 
            className={SELECT}
          >
            <option value="">Selecciona provincia...</option>
            {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {/* 2. DEPARTAMENTO */}
        <div>
          <label className={LABEL}>2. Departamento</label>
          <select 
            required 
            value={selectedDepartment} 
            onChange={onDepartmentChange} 
            className={SELECT}
            disabled={!selectedProvince}
          >
            <option value="">{selectedProvince ? "Selecciona departamento..." : "Primero elegí una provincia"}</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* 3. UBICACIÓN INTERNA (ESCRITA POR EL USUARIO) */}
        <div>
          <label htmlFor={locationInputId} className={LABEL}>3. Barrio / Ciudad</label>
          <input
            type="text"
            id={locationInputId}
            list={`${locationInputId}-options`}
            aria-describedby={`${locationInputId}-hint`}
            name="neighborhood"
            value={formData.neighborhood || ""}
            onChange={handleChange}
            placeholder="Ej: Barrio Norte"
            className={INPUT}
            disabled={!selectedDepartment}
          />
          <datalist id={`${locationInputId}-options`}>
            {suggestions.map((name) => <option key={name} value={name} />)}
          </datalist>
          <p id={`${locationInputId}-hint`} className="mt-1 text-xs text-slate-500">
            Escribí un nombre del catálogo o elegí una sugerencia. Si lo dejás vacío, se usa la ubicación del pin.
          </p>
        </div>
      </div>

      {/* 4. DIRECCIÓN Y MAPA: la dirección escrita mueve el pin */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <label htmlFor={`${locationInputId}-address`} className={LABEL}>4. Dirección exacta</label>
        {toReview && (
          <p role="note" className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
            Revisá el pin: Google Maps ubica esta dirección a {distanceLabel(formData.location_review_m)}. Acomodalo, o confirmá que está bien.
          </p>
        )}
        <MapLocationSelector
          latitude={formData.latitude}
          longitude={formData.longitude}
          address={formData.address}
          onAddressChange={(address) => handleChange({ target: { name: "address", value: address } })}
          inputProps={{ id: `${locationInputId}-address`, name: "address", required: true, placeholder: "Ej: Av. Aconquija 1200", disabled: !selectedDepartment }}
          province={selectedProvince}
          department={selectedDepartment}
          city={area.city}
          focusLat={area.lat}
          focusLng={area.lng}
          onChange={onMapLocationChange}
        />
        <p className="text-sm text-slate-600">
          El pin sigue a la dirección que escribís. Si no quedó justo, arrastralo o tocá el punto correcto en el mapa.
        </p>
        {hasCoords && selectedDepartment && formData.address?.trim() && (
          <GooglePinCheck
            key={[formData.address, area.city, formData.latitude, formData.longitude].join("|")}
            province={selectedProvince} department={selectedDepartment} city={area.city}
            address={formData.address} latitude={formData.latitude} longitude={formData.longitude}
          />
        )}
        {hasCoords && (formData.location_touched || formData.location_review_m != null) && (formData.location_confirmed ? (
          <p role="status" className="flex items-center gap-2 rounded-2xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> Ubicación confirmada
          </p>
        ) : (
          <button type="button" onClick={onConfirmPin}
            className="min-h-11 w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700">
            El pin está bien
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <input
          type="checkbox"
          id="showExactAddress"
          name="showExactAddress"
          checked={formData.showExactAddress}
          onChange={handleChange}
          className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
        />
        <label htmlFor="showExactAddress" className="text-sm font-bold text-slate-700 cursor-pointer selection:bg-transparent select-none">
          Mostrar dirección exacta en la web
        </label>
      </div>
    </section>
  );
}
