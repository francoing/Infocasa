import React from "react";
import { motion } from "framer-motion";
import { useHomeSearch } from "../../../hooks/useHomeSearch";
import HomeSearchBox from "./HomeSearchBox";
import LocationGateModal from "./LocationGateModal";
import ChristmasHero from "./ChristmasHero";
import { isChristmasThemeActive } from "../../../lib/seasonalTheme";

/**
 * Sección hero del Home: título y la caja de búsqueda (con su gate de ubicación).
 * Con el tema navideño activo (`lib/seasonalTheme`) muestra `ChristmasHero`.
 */
export default function HomeHero() {
  const s = useHomeSearch();
  const gate = (
    <LocationGateModal
      open={s.gate.open}
      status={s.gate.status}
      province={s.gate.province}
      error={s.gate.error}
      onAccept={s.gate.onAccept}
      onClose={s.gate.onClose}
    />
  );

  if (isChristmasThemeActive()) {
    return (
      <section
        className="xmas-hero pt-20 pb-32 md:pt-24 md:pb-40 lg:pt-32 lg:pb-32 px-6 lg:px-12 relative overflow-hidden flex items-center min-h-[600px] md:min-h-[650px] lg:min-h-[620px]"
        data-testid="christmas-hero"
      >
        <ChristmasHero s={s} />
        {gate}
      </section>
    );
  }

  return (
    <section className="hero-bg-mockup pt-20 pb-32 md:pt-24 md:pb-40 lg:pt-32 lg:pb-32 px-6 lg:px-12 relative overflow-hidden flex items-center min-h-[600px] md:min-h-[650px] lg:min-h-[620px]">
      <div className="max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
        <div className="lg:col-span-7 space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black text-white leading-tight"
          >
            Encontrá tu próximo <br className="hidden md:block" /> hogar con <span className="text-white">Infocasa</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-white/90 max-w-xl"
          >
            Registrate gratis y publicá tu propiedad en venta o alquiler · Generá el QR y descargá el cartel de punto Infocasa
          </motion.p>
        </div>

        <div className="lg:col-span-5 w-full">
          <HomeSearchBox s={s} />
        </div>
      </div>

      {gate}
    </section>
  );
}
