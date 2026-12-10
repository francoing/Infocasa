import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useNoaManifest, useNoaPlaceSearch } from "./useNoaCatalog";
import { indexTerritory } from "../features/explore/components/noaTerritory.helpers";
import { inventoryPlaces, marketplaceLocationFilters } from "../features/search/marketplaceLocation.helpers";
import { homeSearchKinds, resolveHomePlace } from "../features/home/homeLocation.helpers";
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
  const { propertyTypes: propertyTypeOptions, locations = [], loadingRefs } = usePropertyFormRefs();
  const manifest = useNoaManifest();
  const typed = inputValue.trim().length >= 2;
  const { places, loading, error } = useNoaPlaceSearch(manifest.data, typed);
  const catalogLoading = Boolean(typed && (loadingRefs || (!manifest.isError && loading)));
  const catalogError = Boolean(error || manifest.isError);
  const catalog = useMemo(() => indexTerritory(manifest.data?.provinces ?? [], places, inventoryPlaces(locations))
    .filter((place) => homeSearchKinds.includes(place.kind)), [manifest.data, places, locations]);
  const [locationHint, setLocationHint] = useState("");


  const { status: gateStatus, province: userProvince, error: gateError, checkProvince, reset: resetGate } = useUserProvince();
  const [gateOpen, setGateOpen] = useState(false);
  // Acción disparada tras pasar el gate: "list" (listado /search) o "map" (/explore).
  const [pendingAction, setPendingAction] = useState("list");
  const [locationVerified, setLocationVerified] = useState(
    () => sessionStorage.getItem("infocasa_location_verified") === "true"
  );

  const runAction = useCallback((action, place = null) => {
    const filters = marketplaceLocationFilters({
      operation: mapOperationToApi(operation), propertyTypeId, maxPrice,
    }, place, locations, { named: true });
    navigate(searchViewUrl(action === "map" ? "/explore" : "/search", filters));
  }, [navigate, operation, propertyTypeId, maxPrice, locations]);

  // Cuando el gate se resuelve "allowed", recordamos y ejecutamos la acción pendiente.
  useEffect(() => {
    if (gateStatus === "allowed" && gateOpen) {
      setGateOpen(false);
      setLocationVerified(true);
      sessionStorage.setItem("infocasa_location_verified", "true");
      runAction(pendingAction);
      resetGate();
    }
  }, [gateStatus, gateOpen, pendingAction, resetGate, runAction]);

  const choosePlace = (place) => {
    setSelectedPlace(place);
    setInputValue(place?.name ?? "");
    setLocationHint("");
  };

  const editInput = (value) => {
    setInputValue(value);
    setSelectedPlace(null);
    setLocationHint("");
  };

  const trigger = (action) => {
    const value = inputValue.trim();
    if (!value) {
      if (!locationVerified) {
        setPendingAction(action);
        setGateOpen(true);
        return;
      }
      runAction(action);
      return;
    }
    const place = selectedPlace || (!catalogLoading && !catalogError && resolveHomePlace(catalog, value));
    if (place) {
      runAction(action, place);
      return;
    }
    setLocationHint(catalogLoading ? "El catálogo todavía se está cargando. Probá de nuevo en un momento."
      : catalogError ? "No se pudo verificar todo el catálogo. Elegí un lugar de las sugerencias o volvé a intentar."
        : "Elegí una ubicación de las sugerencias. Si hay varias, agregá la ciudad o provincia.");
    inputRef.current?.focus();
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
    catalog, catalogLoading, catalogError, locationHint, selectedPlace, choosePlace,
    handleSearch, handleMapExplore,
    gate: { open: gateOpen, status: gateStatus, province: userProvince, error: gateError, onAccept: handleGateAccept, onClose: handleGateClose },
  };
};
