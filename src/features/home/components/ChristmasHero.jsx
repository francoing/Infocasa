import React from "react";
import { motion } from "framer-motion";
import HomeSearchBox from "./HomeSearchBox";
import ChristmasGarland from "./ChristmasGarland";

const ALT =
  "Infocasa, La llave de la Navidad. Campaña de Navidad 2026: esta Navidad, que todos los sueños encuentren su hogar.";

/** Ramita de pino con esfera para las esquinas del buscador navideño. */
function CornerSprig({ flip = false }) {
  return (
    <svg
      viewBox="0 0 90 60"
      className={`xmas-search-corner ${flip ? "xmas-search-corner--right" : ""}`}
      aria-hidden="true"
    >
      <g stroke="#14532d" strokeWidth="3" strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <g key={k}>
            <line x1={8 + k * 10} y1={14 + k * 2} x2={2 + k * 10} y2={4 + k * 2} />
            <line x1={8 + k * 10} y1={14 + k * 2} x2={4 + k * 10} y2={24 + k * 2} />
          </g>
        ))}
      </g>
      <line x1="4" y1="12" x2="80" y2="28" stroke="#3f2a14" strokeWidth="2" />
      <ellipse cx="34" cy="10" rx="18" ry="4" fill="#fff" opacity="0.95" />
      <circle cx="22" cy="24" r="4" fill="#d42a2a" />
      <circle cx="29" cy="27" r="4" fill="#d42a2a" />
      <line x1="66" y1="28" x2="66" y2="42" stroke="#c9962b" strokeWidth="1.2" />
      <circle cx="66" cy="49" r="8" fill="#d42a2a" stroke="#8f1414" />
      <circle cx="63" cy="46" r="2.5" fill="#fff" opacity="0.6" />
    </svg>
  );
}

/**
 * Hero navideño del Home. Desde `xl` la imagen de campaña va de fondo, limpia (sin velos ni
 * degradés) y con su proporción real 16:9, así se ve COMPLETA; el título y el buscador van
 * encima. En pantallas más chicas la imagen se muestra completa arriba y el contenido debajo
 * sobre un color liso. Abajo, la guirnalda separa el hero de "Propiedades destacadas".
 * Recibe la API de `useHomeSearch` vía `s` (la maneja `HomeHero`).
 */
export default function ChristmasHero({ s }) {
  return (
    <>
      <div className="xmas-hero">
        <div className="xmas-hero-img xl:hidden" role="img" aria-label={ALT} />
        <span className="sr-only hidden xl:inline">{ALT}</span>
        <div className="xmas-hero-content">
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 xl:grid-cols-12 gap-10 items-center text-left">
            <div className="xl:col-span-7 space-y-5 xl:pt-[12%]">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl 2xl:text-6xl font-black text-white leading-tight xmas-text-shadow"
              >
                Encontrá tu próximo <br className="hidden md:block" /> hogar con <span className="xmas-gold-text">Infocasa</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-lg md:text-xl text-white max-w-xl xmas-text-shadow"
              >
                Registrate gratis y publicá tu propiedad en venta o alquiler · Generá el QR y descargá el cartel de punto Infocasa
              </motion.p>
            </div>
            <div className="xl:col-span-5 w-full xmas-search" data-testid="christmas-search">
              <CornerSprig />
              <CornerSprig flip />
              <HomeSearchBox s={s} />
            </div>
          </div>
        </div>
      </div>
      <ChristmasGarland />
    </>
  );
}
