import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLocationSearch } from "./useLocationSearch";
import { useUserProvince } from "./useUserProvince";
import { usePropertyFormRefs } from "./usePropertyFormRefs";
import { searchViewUrl } from "../features/search/search.helpers";

// Etiqueta de la UI → enum de operación del backend (sale|rent|temporary_rent).
const mapOperationToApi = (op) => {
  if (op === "Alquilar") return "rent";
  if (op === "Temporario") return "temporary_rent";
  return "sale"; // Comprar / Vender
};

/**
 * Lógica del buscador del Home: estado del formulario, autocompletado de localidades,
 * gate de ubicación (se pregunta una sola vez) y navegación a /search o /explore.
 */
export const useHomeSearch = () => {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [operation, setOperation] = useState("Comprar");
  const [inputValue, setInputValue] = useState("");
  const [propertyTypeId, setPropertyTypeId] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  // Lugar elegido del autocomplete (con coords/bbox) → para centrar el mapa en esa zona.
  const [selectedPlace, setSelectedPlace] = useState(null);

  // Tipos reales (id + nombre) para que el select del home use los mismos ids
  // que el panel de filtros.
  const { propertyTypes: propertyTypeOptions } = usePropertyFormRefs();

  const { status: gateStatus, province: userProvince, error: gateError, checkProvince, reset: resetGate } = useUserProvince();
  const [gateOpen, setGateOpen] = useState(false);
  // Acción disparada tras pasar el gate: "list" (listado /search) o "map" (/explore).
  const [pendingAction, setPendingAction] = useState("list");
  const [locationVerified, setLocationVerified] = useState(
    () => sessionStorage.getItem("infocasa_location_verified") === "true"
  );

  const runAction = (action) => {
    navigate(searchViewUrl(action === "map" ? "/explore" : "/search", {
      operation: mapOperationToApi(operation),
      location: inputValue.trim(),
      province: selectedPlace?.state,
      propertyTypeId,
      maxPrice,
      lat: selectedPlace?.lat,
      lng: selectedPlace?.lon,
      bbox: selectedPlace?.bbox,
    }));
  };

  // Cuando el gate se resuelve "allowed", recordamos y ejecutamos la acción pendiente.
  useEffect(() => {
    if (gateStatus === "allowed" && gateOpen) {
      setGateOpen(false);
      setLocationVerified(true);
      sessionStorage.setItem("infocasa_location_verified", "true");
      runAction(pendingAction);
      resetGate();
    }
  }, [gateStatus, operation, inputValue, propertyTypeId, maxPrice, selectedPlace, gateOpen, pendingAction]);

  const { suggestions, loading: geoLoading, setQuery, clearSuggestions } = useLocationSearch();
  const [focusedIdx, setFocusedIdx] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const selectSuggestion = (suggestion) => {
    const value = suggestion.city || suggestion.state || suggestion.value;
    setInputValue(value);
    setSelectedPlace(suggestion);
    setShowSuggestions(false);
    setFocusedIdx(-1);
    clearSuggestions();
  };

  const editInput = (value) => {
    setInputValue(value);
    setSelectedPlace(null);
  };

  const handleTagKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIdx((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIdx((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && focusedIdx >= 0) {
      e.preventDefault();
      selectSuggestion(suggestions[focusedIdx]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setFocusedIdx(-1);
    }
  };

  // Dispara una acción ("list" | "map"). El gate de ubicación SOLO se abre si
  // no hay dirección cargada y todavía no se verificó la provincia en la sesión:
  // con dirección cargada se navega directo (los resultados van por la dirección).
  const trigger = (action) => {
    if (!locationVerified && inputValue.trim() === "") {
      setPendingAction(action);
      setGateOpen(true);
      return;
    }
    runAction(action);
  };

  // Submit / Enter y botón "Listado de propiedades": van al listado /search.
  const handleSearch = (e) => {
    e.preventDefault();
    trigger("list");
  };

  // Botón "Buscar en Mapa": va al explorador de mapa /explore.
  const handleMapExplore = () => trigger("map");

  const handleGateAccept = () => checkProvince();

  const handleGateClose = () => {
    setGateOpen(false);
    resetGate();
    inputRef.current?.focus();
  };

  return {
    inputRef,
    operation, setOperation,
    inputValue, setInputValue: editInput,
    propertyTypeId, setPropertyTypeId, propertyTypeOptions,
    maxPrice, setMaxPrice,
    suggestions, geoLoading, setQuery,
    focusedIdx, setFocusedIdx,
    showSuggestions, setShowSuggestions,
    selectSuggestion, handleTagKeyDown,
    handleSearch, handleMapExplore,
    gate: { open: gateOpen, status: gateStatus, province: userProvince, error: gateError, onAccept: handleGateAccept, onClose: handleGateClose },
  };
};
