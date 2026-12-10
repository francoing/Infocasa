import React from "react";
import { MessageSquareText, Phone } from "lucide-react";
import { useParams } from "react-router-dom";
import { useContactTracking } from "@/hooks/useSiteTracking";

/** Precio corto para la barra: "USD 85.000" / "$ 450.000 /mes". */
function shortPrice(property) {
  const symbol = property.priceCurrency === "USD" ? "USD" : "$";
  const amount = Number(property.price);
  if (!Number.isFinite(amount) || amount <= 0) return "Precio a consultar";
  return `${symbol} ${amount.toLocaleString("es-AR")}${property.operation === "Alquiler" ? " /mes" : ""}`;
}

/**
 * Barra fija de contacto en la ficha (solo celular, reemplaza a la barra de navegación):
 * precio siempre a la vista + "Llamar" (si quien publica dejó teléfono) + "Consultar", que
 * lleva al formulario de contacto.
 */
export default function MobileContactBar({ property, publisher, targetId = "contactar" }) {
  const { id: propertyId } = useParams();
  const trackContact = useContactTracking();
  const phoneDigits = `${publisher?.phoneArea ?? ""}${publisher?.phoneNumber ?? ""}`.replace(/[^\d]/g, "");

  const goToForm = () => {
    const el = document.getElementById(targetId);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.querySelector("input, textarea")?.focus({ preventScroll: true });
  };

  return (
    <div
      data-testid="mobile-contact-bar"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-3"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">{property.operation}</p>
        <p className="text-lg font-black text-slate-900 leading-tight truncate">{shortPrice(property)}</p>
      </div>
      {phoneDigits && (
        <a
          href={`tel:${phoneDigits}`}
          onClick={() => trackContact("phone", propertyId)}
          aria-label="Llamar a quien publica"
          className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center active:scale-95 transition-transform"
        >
          <Phone className="h-5 w-5" />
        </a>
      )}
      <button
        type="button"
        onClick={goToForm}
        className="h-12 shrink-0 rounded-xl bg-blue-600 px-5 text-sm font-black text-white flex items-center gap-2 active:scale-95 transition-transform shadow-lg shadow-blue-600/20"
      >
        <MessageSquareText className="h-5 w-5" /> Consultar
      </button>
    </div>
  );
}
