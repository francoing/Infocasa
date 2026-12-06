import { useCallback, useEffect, useRef, useState } from "react";
import { readNoaProvinces } from "./useNoaCatalog";
import { findProvinceAt, isAllowedProvince } from "./useUserProvince.helpers";

const initialState = { status: "idle", province: null, error: null, coords: null };

function locationError(message, status = "error") {
  return { ...initialState, status, error: message };
}

export function useUserProvince() {
  const [state, setState] = useState(initialState);
  const attempt = useRef(null);

  useEffect(() => () => attempt.current?.abort(), []);

  const checkProvince = useCallback(() => {
    attempt.current?.abort();
    if (!navigator.geolocation) {
      setState(locationError("Tu navegador no soporta geolocalización"));
      return;
    }

    const controller = new AbortController();
    attempt.current = controller;
    const { signal } = controller;
    setState({ ...initialState, status: "checking" });

    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      if (signal.aborted) return;
      try {
        const data = await readNoaProvinces(signal);
        if (data.type !== "FeatureCollection" || !data.features?.length) throw new Error("Catálogo territorial inválido");
        const province = findProvinceAt(data, coords);
        if (signal.aborted) return;
        setState(isAllowedProvince(province)
          ? { ...initialState, status: "allowed", province, coords: { lat: coords.latitude, lng: coords.longitude } }
          : { ...initialState, status: "blocked", province });
      } catch {
        if (!signal.aborted) setState(locationError("No pudimos cargar el mapa de cobertura."));
      }
    }, (error) => {
      if (signal.aborted) return;
      setState(error.code === error.PERMISSION_DENIED
        ? locationError("Permiso de ubicación denegado", "denied")
        : locationError("No se pudo obtener tu ubicación"));
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  }, []);

  const reset = useCallback(() => {
    attempt.current?.abort();
    setState(initialState);
  }, []);

  return { ...state, checkProvince, reset };
}
