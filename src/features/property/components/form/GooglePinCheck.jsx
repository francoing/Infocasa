import React from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { useGoogleLocationCheck } from "../../../../hooks/useGoogleLocationCheck";
import { distanceLabel, googleMapsUrl } from "../../propertyLocation.helpers";

const MESSAGES = {
  match: () => "Google Maps ubica la dirección en el mismo lugar que el pin.",
  far: (meters) => `Google Maps ubica esta dirección a ${distanceLabel(meters)} del pin. Miralo ahí y acomodá el pin si hace falta.`,
  not_found: () => "Google Maps no encontró esa calle con esa altura. Revisá el pin a mano.",
};

/**
 * Compara el pin con Google. Solo muestra la distancia: el punto de Google no se dibuja en nuestro mapa
 * ni se copia al aviso (spec property/google_pin_check).
 */
export default function GooglePinCheck({ province, department, city, address, latitude, longitude }) {
  const check = useGoogleLocationCheck();
  const place = { province, department, city, address, latitude, longitude };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => check.mutate(place)} disabled={check.isPending}
          className="flex min-h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60">
          {check.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Comparar con Google Maps
        </button>
        <a href={googleMapsUrl(place)} target="_blank" rel="noopener noreferrer"
          className="flex min-h-11 items-center gap-2 px-2 text-sm font-bold text-blue-600 hover:underline">
          Ver la dirección en Google Maps <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
      {check.isError && <p role="alert" className="text-sm font-semibold text-red-600">No pudimos consultar Google Maps. Probá más tarde.</p>}
      {check.data && (
        <p role="status" className={`rounded-xl px-3 py-2 text-sm font-semibold ${check.data.status === "match" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-900"}`}>
          {MESSAGES[check.data.status]?.(check.data.distance_m)}
        </p>
      )}
    </div>
  );
}
