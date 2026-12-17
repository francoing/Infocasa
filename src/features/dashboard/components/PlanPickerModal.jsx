import React, { useEffect } from "react";
import { Check, Clock, Crown, Gift, Sparkles, Star, X, Zap } from "lucide-react";
import OneTimePaymentNote from "@/common/components/OneTimePaymentNote";
import ArchivePolicyNote from "@/common/components/ArchivePolicyNote";
import { BRAND, getPlanConfig, buildFeatures, formatPrice } from "@/features/profile/planCatalog";

/**
 * Pop-up de selección de plan del tablero (upgrade de suscripción).
 * Misma estética que la sección de planes del perfil: badges, precio en ARS,
 * beneficios con check y botón rojo de marca. El modo nocturno lo resuelve
 * la capa global `styles/dark-mode.css` (solo se usan utilidades mapeadas allí).
 */
export default function PlanPickerModal({ plans, userPlan, onChoose, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-picker-title"
    >
      <div className="bg-white w-full max-w-5xl rounded-3xl sm:rounded-[2rem] shadow-2xl max-h-[92vh] overflow-hidden flex flex-col">
        {/* Encabezado de marca */}
        <header
          className="relative px-6 sm:px-10 pt-7 pb-8 text-white overflow-hidden shrink-0"
          style={{ background: `linear-gradient(120deg, ${BRAND.red} 0%, #cc0014 55%, #8f000e 100%)` }}
        >
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-20 w-64 h-64 rounded-full opacity-20"
            style={{ background: BRAND.gold }}
          />
          <div
            aria-hidden="true"
            className="absolute right-24 -bottom-24 w-48 h-48 rounded-full opacity-10"
            style={{ background: "#ffffff" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            style={{ background: "rgba(255,255,255,0.18)", color: "#fff" }}
          >
            <X className="w-5 h-5" />
          </button>
          <div className="relative">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-3"
              style={{ background: BRAND.gold, color: BRAND.gray }}
            >
              <Sparkles className="w-3 h-3" /> Planes Infocasa
            </span>
            <h3 id="plan-picker-title" className="text-2xl sm:text-3xl font-black leading-tight" style={{ color: "#fff" }}>
              Elegí tu plan y potenciá tus publicaciones
            </h3>
            <p className="mt-1.5 text-sm sm:text-base font-medium max-w-2xl" style={{ color: "rgba(255,255,255,0.85)" }}>
              Más propiedades, más destacadas y más visibilidad en Infocasa. Pagás una sola vez, sin renovaciones automáticas.
            </p>
          </div>
        </header>

        {/* Planes */}
        <div className="overflow-y-auto px-4 sm:px-8 pt-8 pb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {plans.map((plan) => {
              const config = getPlanConfig(plan.name);
              const features = buildFeatures(plan, config);
              const isCurrent = userPlan?.planId === plan.id;
              const isFree = Number(plan.price) === 0;

              return (
                <article
                  key={plan.id}
                  data-testid={`plan-option-${plan.id}`}
                  className={`relative rounded-3xl border-2 p-5 sm:p-6 flex flex-col transition-all duration-300 ${
                    isCurrent
                      ? "bg-gradient-to-b from-white to-red-50/30 border-red-500 shadow-xl shadow-red-500/10"
                      : "bg-white border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-lg hover:-translate-y-0.5"
                  }`}
                >
                  {config.badge && (
                    <span
                      className="absolute -top-3 left-5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap"
                      style={config.badgeStyle}
                    >
                      {config.icon === "crown" ? <Crown className="w-3 h-3 inline mr-1" /> : <Gift className="w-3 h-3 inline mr-1" />}
                      {config.badge}
                    </span>
                  )}
                  {isCurrent && (
                    <span
                      className="absolute -top-3 right-5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap flex items-center gap-1"
                      style={{ background: BRAND.red, color: "#fff" }}
                    >
                      <Star className="w-3 h-3 fill-white" /> Tu plan
                    </span>
                  )}

                  <h4 className="mt-2 text-lg font-black text-[#4a4a49] uppercase tracking-wide">{plan.name}</h4>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className={`text-3xl sm:text-4xl font-black ${isFree ? "text-green-600" : "text-[#1a1a1a]"}`}>
                      {isFree ? "Gratis" : formatPrice(plan.price)}
                    </span>
                    {!isFree && <span className="text-xs font-bold text-slate-400">por 30 días</span>}
                  </div>

                  <div className="h-px w-full bg-slate-100 my-4" />

                  <ul className="space-y-2.5 mb-5 flex-1">
                    {features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#4a4a49]/90">
                        <span className="w-5 h-5 rounded-full bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-red-600" strokeWidth={3} />
                        </span>
                        <span className="font-semibold leading-tight">{f}</span>
                      </li>
                    ))}
                  </ul>

                  {config.promoNote && (
                    <div
                      className="flex items-center justify-center gap-2 text-[11px] font-bold rounded-xl px-3 py-2 mb-4 bg-amber-50 text-amber-800"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {config.promoNote}
                    </div>
                  )}

                  {isCurrent ? (
                    <button
                      type="button"
                      disabled
                      className="w-full py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-400 cursor-default select-none border border-slate-200"
                    >
                      Plan actual
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onChoose(plan)}
                      className="w-full py-3 rounded-xl text-sm font-black transition-all active:scale-[0.98] flex items-center justify-center gap-2 hover:brightness-110"
                      style={{
                        background: `linear-gradient(to right, ${BRAND.red}, #cc0014)`,
                        color: "#fff",
                        boxShadow: `0 8px 20px -8px ${BRAND.red}80`,
                      }}
                    >
                      <Zap className="w-4 h-4 fill-white" /> Elegir plan
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <OneTimePaymentNote detail="Los planes pagos duran 30 días y se pagan una sola vez." />
            <ArchivePolicyNote variant="plan" />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full py-3 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Ahora no
          </button>
        </div>
      </div>
    </div>
  );
}
