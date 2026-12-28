import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, HeartHandshake, KeyRound } from "lucide-react";
import { cn } from "../../../lib/utils";

/** Accesos por perfil: cada uno va directo a su página (antes estaban en un pop-up). */
const PROFILES = [
  { to: "/interesados", label: "Busco propiedad", hint: "Recibí avisos a tu medida", icon: HeartHandshake },
  { to: "/publicar-gratis", label: "Soy dueño directo", hint: "Publicá sin intermediarios", icon: KeyRound },
  { to: "/plan-fundador", label: "Soy inmobiliaria", hint: "Sumá tu cartera completa", icon: Building2 },
];

/** Tres accesos debajo del buscador. Con `overlap` se apoyan sobre el borde de la foto. */
export default function HomeQuickAccess({ overlap = true }) {
  return (
    <nav
      aria-label="Accesos por perfil"
      className={cn("relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6", overlap ? "-mt-10 sm:-mt-11" : "mt-8")}
    >
      <ul className="grid grid-cols-3 gap-2.5 sm:gap-5">
        {PROFILES.map(({ to, label, hint, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-[#1f1f1f] px-2 py-3.5 text-center shadow-lg shadow-black/20 transition-colors hover:bg-[#2d2d2d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 md:flex-row md:gap-4 md:px-5 md:py-5 md:text-left"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ffda31] text-[#1a1a1a] md:h-12 md:w-12">
                <Icon className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 md:flex-1">
                <span className="block text-[13px] font-bold leading-tight text-white md:text-base">{label}</span>
                <span className="mt-0.5 hidden text-sm text-slate-300 md:block">{hint}</span>
              </span>
              <ArrowRight className="hidden h-5 w-5 shrink-0 text-[#ffda31] transition-transform group-hover:translate-x-1 lg:block" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
