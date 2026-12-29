import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Search, Loader2, MapPin } from 'lucide-react';
import { useGeoapifyAutocomplete } from '../../../hooks/useGeoapifyPlaces';
import { geocodeStructured, reverseGeocode } from '../../../hooks/geocodeAddress';
import { mainCity } from '../propertyLocation.helpers';
import 'leaflet/dist/leaflet.css';

const customIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const DEFAULT_CENTER = [-26.8083, -65.2176]; // San Miguel de Tucumán
const round6 = (n) => Number(n.toFixed(6));

const NOTICES = {
  street: "Encontramos la calle pero no la altura: el pin es aproximado. Movelo hasta la puerta.",
  missing: "No encontramos esa dirección. Tocá el mapa para marcar el punto.",
};

function LocationMarker({ position, onMove }) {
  useMapEvents({ click: (e) => onMove(e.latlng) });
  return position === null ? null : (
    <Marker position={position} icon={customIcon} draggable eventHandlers={{ dragend: (e) => onMove(e.target.getLatLng()) }} />
  );
}

function MapController({ markerLat, markerLng, focusLat, focusLng }) {
  const map = useMap();
  const hasMarker = markerLat != null && markerLng != null;

  useEffect(() => {
    if (hasMarker) map.setView([markerLat, markerLng], Math.max(map.getZoom(), 15));
  }, [markerLat, markerLng, hasMarker, map]);

  useEffect(() => {
    if (!hasMarker && focusLat != null && focusLng != null) map.setView([focusLat, focusLng], 13);
  }, [focusLat, focusLng, hasMarker, map]);

  return null;
}

/** Altura que escribió la persona ("Av. Aconquija 1200" → "1200"), si no es parte del nombre de la calle. */
const typedNumber = (text) => text.split(",")[0].trim().match(/\p{L}.*?\s(?:n[°º]?\s*)?(\d{1,5})\b/iu)?.[1] || "";
const isPrecise = (s, number) => Boolean(s.housenumber) && s.resultType !== "street" && (!number || s.housenumber === number);

/**
 * Buscador de direcciones + mapa con pin. La dirección escrita mueve el pin, y el pin se puede
 * arrastrar. Con `onAddressChange` el buscador ES el campo de dirección del formulario.
 */
export default function MapLocationSelector({
  latitude, longitude, address = '', province = '', department = '', city = '', focusLat = null, focusLng = null,
  onChange, onAddressChange, inputProps = {},
}) {
  const [input, setInput] = useState(address);
  const [open, setOpen] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [notice, setNotice] = useState("");
  const [pinAddress, setPinAddress] = useState("");
  const [focused, setFocused] = useState(false);
  const [pending, setPending] = useState(false); // escribió y todavía no se ubicó en el mapa
  const { suggestions, loading, error, noResults, setQuery, clearSuggestions } = useGeoapifyAutocomplete();
  // Cada acción invalida las respuestas de red anteriores: la última decisión de la persona gana.
  const action = useRef(0);

  useEffect(() => {
    setInput(address);
  }, [address]);

  const position = latitude && longitude ? [latitude, longitude] : null;
  const center = position || (focusLat != null && focusLng != null ? [focusLat, focusLng] : DEFAULT_CENTER);
  const searchCity = city || mainCity(province, department);

  const movePin = async (latlng) => {
    const current = ++action.current;
    const point = { latitude: round6(latlng.lat), longitude: round6(latlng.lng) };
    setPending(false);
    setNotice("");
    setPinAddress("");
    onChange(point);
    try {
      const found = await reverseGeocode(point.latitude, point.longitude);
      if (found && current === action.current) setPinAddress(found);
    } catch { /* el pin queda igual, sin referencia escrita */ }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    action.current++;
    setFocused(true);
    setInput(value);
    onAddressChange?.(value);
    setOpen(true);
    setPending(true);
    setNotice("");
    setPinAddress("");
    setQuery([value, searchCity, province].filter(Boolean).join(', '), { lat: focusLat, lng: focusLng }, value);
  };

  const locate = async (s, { keepText = false } = {}) => {
    const current = ++action.current;
    const number = typedNumber(input) || s.housenumber;
    const text = [s.street, s.housenumber || number].filter(Boolean).join(" ") || s.formatted;
    setOpen(false);
    setPending(false);
    setPinAddress("");
    if (!keepText) {
      setInput(onAddressChange ? text : s.formatted);
      onAddressChange?.(text);
    }
    clearSuggestions();
    onChange({ latitude: round6(s.lat), longitude: round6(s.lon) });
    setNotice(isPrecise(s, number) ? "" : NOTICES.street);
    if (!number || !s.street) return;

    setResolving(true);
    try {
      const precise = await geocodeStructured(number, s.street, s.city || searchCity, s.state || province);
      if (precise && current === action.current) {
        onChange(precise);
        setNotice("");
      }
    } catch { /* queda el punto de la sugerencia, con su aviso */ }
    finally { setResolving(false); }
  };

  // Si no eligió una sugerencia y siguió con otra cosa, el mapa igual va a la dirección escrita.
  useEffect(() => {
    if (!focused && pending && !loading && suggestions.length > 0) locate(suggestions[0], { keepText: true });
  }, [focused, pending, loading, suggestions]);

  const message = notice || (pending && noResults ? NOTICES.missing : "");

  return (
    <div className="w-full space-y-3">
      <div className="relative">
        <input
          type="text"
          autoComplete="off"
          placeholder="Buscá la dirección exacta (Ej: Av. Aconquija 1200)"
          className="w-full pl-11 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 transition-all outline-none font-semibold text-slate-700 placeholder-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
          {...inputProps}
          value={input}
          onChange={handleInputChange}
          onFocus={() => { setFocused(true); if (suggestions.length > 0) setOpen(true); }}
          onBlur={() => { setFocused(false); setOpen(false); }}
        />
        <Search className="absolute left-4 top-4 w-4 h-4 text-slate-400" />
        {(loading || resolving) && <Loader2 className="absolute right-4 top-4 w-4 h-4 text-blue-500 animate-spin" />}

        {open && suggestions.length > 0 && (
          <ul className="absolute z-[1000] mt-2 w-full bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
            {suggestions.map((s, i) => (
              <li key={`${s.lat}-${s.lon}-${i}`}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => locate(s)}
                  className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-blue-50/60 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                  <span className="text-sm font-semibold text-slate-700 leading-snug">{s.formatted}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p className="text-xs font-bold text-red-500 ml-1">{error}</p>}
      {message && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">{message}</p>}

      <div className="w-full h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-inner z-0 relative">
        <MapContainer
          center={center}
          zoom={14}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} onMove={movePin} />
          <MapController
            markerLat={position ? latitude : null}
            markerLng={position ? longitude : null}
            focusLat={focusLat}
            focusLng={focusLng}
          />
        </MapContainer>
      </div>
      {pinAddress && <p className="ml-1 text-xs text-slate-500">El pin está cerca de: {pinAddress}</p>}
    </div>
  );
}
