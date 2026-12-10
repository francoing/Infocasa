import { useEffect, useMemo, useState } from "react";
import { useNoaCatalog } from "../../../hooks/useNoaCatalog";
import { mapTarget } from "./TerritoryLayers";
import { normalized, territoryAreaToken, territorySelection } from "./noaTerritory.helpers";

const noSelection = { province: "", department: "", government: "", locality: "", neighborhood: "", layer: "" };
const emptyPlaces = [];

function updateTerritory(previous, key, value) {
  const selection = { ...previous, paintedFocus: false, filterFocus: false };
  if (key === "overview") return { ...noSelection, overview: true };
  if (key === "province") return { ...noSelection, province: value, layer: value ? "departments" : "" };
  if (key === "department") return { ...selection, department: value, government: "", locality: "", neighborhood: "", layer: value ? "localities" : "departments" };
  if (key === "government") return { ...selection, government: value, locality: "", neighborhood: "", layer: value ? "governments" : "departments" };
  if (key === "locality") return { ...selection, locality: value, neighborhood: "", layer: value ? "localities" : "departments" };
  return { ...selection, [key]: value };
}

export function useTerritorySelection({ focus, area, areaToken, officialArea, paintedArea, drawing, filterProvince }) {
  const [selection, setSelection] = useState(noSelection);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [focusRevision, setFocusRevision] = useState(0);
  const catalog = useNoaCatalog(selection);
  const provinces = catalog.manifest.data?.provinces ?? emptyPlaces;
  const province = provinces.find((item) => item.id === selection.province);
  const filteredProvinceId = filterProvince
    ? provinces.find((item) => normalized(item.name) === normalized(filterProvince))?.id : "";
  useEffect(() => {
    setSelection((previous) => {
      if (filteredProvinceId) {
        return { ...noSelection, province: filteredProvinceId, layer: "departments", filterFocus: true };
      }
      return previous.filterFocus ? noSelection : previous;
    });
    if (filteredProvinceId) setSelectedPlace(null);
  }, [filteredProvinceId, filterProvince]);
  const places = catalog.places.data ?? emptyPlaces;
  const detail = selectedPlace ?? places.find((place) => place.id === selection.locality);
  const target = useMemo(() => mapTarget({
    provinces, province, selection, boundaries: catalog.boundaries.data,
    places, manualFocus: focus, area, selectedPlace, officialArea, paintedArea,
  }), [provinces, province, selection, catalog.boundaries.data, places, focus, area, selectedPlace, officialArea, paintedArea]);

  useEffect(() => {
    setSelection((previous) => previous.overview ? noSelection : previous);
  }, [focus, areaToken]);

  useEffect(() => {
    if (!officialArea) return;
    setSelectedPlace(officialArea);
    setSelection({ ...territorySelection(officialArea), government: "", neighborhood: "" });
  }, [officialArea]);

  useEffect(() => {
    if (!paintedArea) return;
    setSelectedPlace(null);
    if (paintedArea.localities) {
      setSelection((previous) => ({
        ...(previous.province === paintedArea.province ? previous : noSelection),
        province: paintedArea.province, locality: "", neighborhood: "", layer: "localities", paintedFocus: true,
      }));
      return;
    }
    setSelection(territorySelection({ ...paintedArea, kind: "locality", id: paintedArea.locality }));
  }, [paintedArea]);

  const selectZone = (key, value, refocus = false) => {
    if (drawing) return;
    if (key !== "layer") setSelectedPlace(null);
    const city = key === "locality" && places.find((place) => place.id === value);
    setSelection((previous) => city ? { ...territorySelection(city), government: "" } : updateTerritory(previous, key, value));
    if (refocus) setFocusRevision((previous) => previous + 1);
  };

  const pickPlace = (place) => {
    if (drawing || !place) return;
    setSelectedPlace(place);
    setSelection({ ...territorySelection(place), government: "", layer: place.kind === "province" ? "departments" : "localities" });
    setFocusRevision((previous) => previous + 1);
  };

  return {
    selection, catalog, province, selectedPlace, focusRevision, target,
    territoryToken: territoryAreaToken(detail), selectZone, pickPlace,
    clearPlace: () => selectZone("province", ""),
  };
}
