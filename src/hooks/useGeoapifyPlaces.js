import { useState, useEffect, useRef, useCallback } from "react";

const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;
const GEOAPIFY_URL = "https://api.geoapify.com/v1/geocode/autocomplete";

/**
 * Hook para autocomplete de ubicaciones vía Geoapify Geocoding API.
 * Filtrado a Argentina (countrycode:ar).
 *
 * `setQuery(texto, cerca, escrito)`: `cerca` ({ lat, lng }) prioriza esa zona; `escrito` es lo que
 * tipeó la persona, sin la ciudad agregada (define el mínimo de letras).
 *
 * Retorna:
 *   suggestions   — array de { value, lat, lon, formatted }
 *   loading       — boolean
 *   error         — string | null
 *   noResults     — true si la última búsqueda terminó sin sugerencias
 *   setQuery      — function a llamar en onChange del input
 *   clearSuggestions — limpiar después de seleccionar
 */
export function useGeoapifyAutocomplete() {
  const [{ text: query, lat, lng }, setSearch] = useState({ text: "", lat: null, lng: null });
  const [noResults, setNoResults] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const hasKey = Boolean(API_KEY);

  const setQuery = useCallback((text, near, typed = text) => {
    setNoResults(false);
    setSearch({ text: typed.trim().length < 2 ? "" : text, lat: near?.lat ?? null, lng: near?.lng ?? null });
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setNoResults(false);
    setError(null);
  }, []);

  useEffect(() => {
    if (!hasKey) return;

    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setError(null);
      return;
    }

    // Cancelar fetch anterior
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Debounce 300ms
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          text: query.trim(),
          filter: "countrycode:ar",
          limit: "6",
          lang: "es",
          apiKey: API_KEY,
        });
        if (lat != null && lng != null) params.set("bias", `proximity:${lng},${lat}`);

        const res = await fetch(`${GEOAPIFY_URL}?${params}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          setError(`Error ${res.status}: ${res.statusText}`);
          setSuggestions([]);
          return;
        }

        const data = await res.json();

        const mapped = (data.features || []).map((f) => ({
          value: f.properties.formatted,
          lat: f.properties.lat,
          lon: f.properties.lon,
          // bbox del feature [minLon, minLat, maxLon, maxLat] → permite hacer zoom al área (ciudad/depto).
          bbox: Array.isArray(f.bbox) && f.bbox.length === 4 ? f.bbox : null,
          city: f.properties.city || f.properties.county || "",
          state: f.properties.state || "",
          street: f.properties.street || "",
          housenumber: f.properties.housenumber || "",
          resultType: f.properties.result_type || "",
          formatted: f.properties.formatted,
        }));

        setSuggestions(mapped);
        setNoResults(mapped.length === 0);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Error al obtener sugerencias.");
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(debounceRef.current);
      if (controller) controller.abort();
    };
  }, [query, lat, lng, hasKey]);

  return { suggestions, loading, error, noResults, setQuery, clearSuggestions };
}
