import React from "react";
import { useAgencyShowcase } from "@/hooks/useAgencies";

/** Con pocas inmobiliarias no se desplaza: se muestran fijas y centradas. */
const MIN_LOGOS_TO_SCROLL = 6;

function Logo({ agency, hidden = false }) {
  return (
    <li className="agency-logo-chip" aria-hidden={hidden || undefined} title={hidden ? undefined : agency.name}>
      <img src={agency.logo_url} alt={hidden ? "" : agency.name} loading="lazy" decoding="async" />
    </li>
  );
}

/**
 * Carrusel discreto con los logos de las inmobiliarias que se sumaron (v2.4).
 * Se desplaza lento, se frena al pasar el mouse y queda quieto con "reducir movimiento".
 * Sin inmobiliarias con logo no se muestra.
 */
export default function AgencyLogosCarousel() {
  const { data: agencies = [] } = useAgencyShowcase();
  if (agencies.length === 0) return null;

  const scrolls = agencies.length >= MIN_LOGOS_TO_SCROLL;

  return (
    <section className="agency-logos-band py-10 bg-[#1f1f1f]" aria-labelledby="agency-logos-title">
      <h2 id="agency-logos-title" className="mb-6 text-center text-xs font-bold uppercase tracking-widest text-[#ffda31]">
        Inmobiliarias que ya publican en Infocasa
      </h2>
      <div className={scrolls ? "agency-logos-viewport" : "px-6"}>
        <ul className={scrolls ? "agency-logos-track" : "flex flex-wrap justify-center gap-8"}>
          {agencies.map((a) => <Logo key={a.id} agency={a} />)}
          {/* Copia para que el desplazamiento sea continuo; oculta para lectores de pantalla. */}
          {scrolls && agencies.map((a) => <Logo key={`copy-${a.id}`} agency={a} hidden />)}
        </ul>
      </div>
    </section>
  );
}
