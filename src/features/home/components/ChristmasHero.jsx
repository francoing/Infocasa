import React, { useRef } from "react";
import { motion } from "framer-motion";
import HomeSearchBox from "./HomeSearchBox";
import ChristmasGarland from "./ChristmasGarland";
import { useHeroScene } from "../../../hooks/useHeroScene";
import { SCENES } from "../../../lib/heroScenes";

const ALT =
  "Infocasa, La llave de la Navidad. Campaña de Navidad 2026: esta Navidad, que todos los sueños encuentren su hogar.";

/**
 * Fondos de la campaña (día / tarde / noche). Solo están en el DOM el actual y el anterior:
 * el actual entra con un fundido suave encima del anterior.
 */
function HeroScenes({ index, prev, className = "" }) {
  const shown = prev === index || prev == null ? [index] : [prev, index];
  return (
    <div className={`xmas-scenes ${className}`.trim()} aria-hidden="true">
      {shown.map((i) => (
        <div
          key={SCENES[i].id}
          data-scene={SCENES[i].id}
          className={`xmas-scene xmas-scene--${SCENES[i].id} ${i === index && shown.length > 1 ? "is-entering" : ""}`.trim()}
        />
      ))}
    </div>
  );
}

/**
 * Hero navideño del Home. Desde `xl` la imagen de campaña va de fondo, limpia (sin velos ni
 * degradés) y con su proporción real 16:9, así se ve COMPLETA; el título y el buscador van
 * encima. En pantallas más chicas la imagen se muestra completa arriba y el contenido debajo
 * sobre un color liso. Abajo, la guirnalda separa el hero de "Propiedades destacadas".
 * El fondo rota cada 5 minutos entre día, tarde y noche (y se cambia desde la tuerca).
 * Recibe la API de `useHomeSearch` vía `s` (la maneja `HomeHero`).
 */
export default function ChristmasHero({ s }) {
  const { index } = useHeroScene({ rotate: true });
  const prevRef = useRef({ shown: index, prev: null });
  if (prevRef.current.shown !== index) prevRef.current = { shown: index, prev: prevRef.current.shown };
  const { prev } = prevRef.current;

  return (
    <>
      <div className="xmas-hero" data-scene={SCENES[index].id}>
        <HeroScenes index={index} prev={prev} className="hidden xl:block" />
        <div className="xmas-hero-img xl:hidden" role="img" aria-label={ALT}>
          <HeroScenes index={index} prev={prev} />
        </div>
        <span className="sr-only hidden xl:inline">{ALT}</span>
        {/* Papá Noel grande, abajo a la derecha, con los pies justo en el borde con "Propiedades destacadas" */}
        <img
          src="/img/navidad/papa-noel.webp"
          alt=""
          aria-hidden="true"
          className="xmas-santa"
          data-testid="christmas-santa"
          width="585"
          height="1100"
          decoding="async"
        />
        <div className="xmas-hero-content">
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-10 items-center text-left">
            <div className="xl:col-span-7 space-y-5 xl:pt-[12%]">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[2rem] sm:text-4xl md:text-5xl 2xl:text-6xl font-black text-white leading-tight xmas-text-shadow"
              >
                Encontrá tu próximo <br className="hidden md:block" /> hogar con <span className="xmas-gold-text">Infocasa</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="hidden sm:block text-lg md:text-xl text-white max-w-xl xmas-text-shadow"
              >
                Registrate gratis y publicá tu propiedad en venta o alquiler · Generá el QR y descargá el cartel de punto Infocasa
              </motion.p>
            </div>
            <div className="xl:col-span-5 w-full xmas-search" data-testid="christmas-search">
              <HomeSearchBox s={s} />
            </div>
          </div>
        </div>
      </div>
      <ChristmasGarland />
    </>
  );
}
