import React from "react";
import { useHomeSearch } from "../../../hooks/useHomeSearch";
import HomeSearchBox from "./HomeSearchBox";
import HomeQuickAccess from "./HomeQuickAccess";
import LocationGateModal from "./LocationGateModal";
import ChristmasHero from "./ChristmasHero";
import { isChristmasThemeActive } from "../../../lib/seasonalTheme";

/**
 * Apertura del Home (3.2): foto de fondo, un título corto y el buscador a lo ancho; los tres
 * accesos por perfil quedan apoyados sobre el borde de la foto. Todo entra en la primera pantalla.
 * Con el tema navideño activo (`lib/seasonalTheme`) muestra `ChristmasHero`.
 */
export default function HomeHero() {
  const s = useHomeSearch();
  const xmas = isChristmasThemeActive();

  return (
    <>
      {xmas ? (
        <section className="relative" data-testid="christmas-hero">
          <ChristmasHero s={s} />
        </section>
      ) : (
        <section className="home-hero" data-testid="home-hero">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <h1 className="text-[1.75rem] sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.12] text-balance">
              Encontrá tu próximo hogar
            </h1>
            <p className="mt-2 sm:mt-3 text-[15px] sm:text-lg font-medium text-white/90">
              Casas, departamentos y terrenos en todo el NOA.
            </p>
            <div className="mt-5 sm:mt-7">
              <HomeSearchBox s={s} />
            </div>
          </div>
        </section>
      )}
      <HomeQuickAccess overlap={!xmas} />
      <LocationGateModal
        open={s.gate.open}
        status={s.gate.status}
        province={s.gate.province}
        error={s.gate.error}
        onAccept={s.gate.onAccept}
        onClose={s.gate.onClose}
      />
    </>
  );
}
