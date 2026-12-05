import React from "react";
import { motion } from "framer-motion";
import HomeSearchBox from "./HomeSearchBox";

/**
 * Contenido del hero navideño del Home. La imagen de campaña va de FONDO (clase `xmas-hero`
 * en `index.css`: cubre el alto/ancho que necesite el hero, con velo verde elfo / azul noche
 * para que el texto se lea). Mismo layout que el hero normal: título + buscador.
 * Recibe la API de `useHomeSearch` vía `s` (la maneja `HomeHero`).
 */
export default function ChristmasHero({ s }) {
  return (
    <>
      <span className="sr-only">
        Infocasa, La llave de la Navidad. Campaña de Navidad 2026: esta Navidad, que todos los sueños encuentren su hogar.
      </span>
      <div className="xmas-snow" aria-hidden="true" />
      <div className="max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
        <div className="lg:col-span-7 space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black text-white leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
          >
            Encontrá tu próximo <br className="hidden md:block" /> hogar con <span className="xmas-gold-text">Infocasa</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-white/90 max-w-xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
          >
            Registrate gratis y publicá tu propiedad en venta o alquiler · Generá el QR y descargá el cartel de punto Infocasa
          </motion.p>
        </div>
        <div className="lg:col-span-5 w-full xmas-search">
          <HomeSearchBox s={s} />
        </div>
      </div>
    </>
  );
}
