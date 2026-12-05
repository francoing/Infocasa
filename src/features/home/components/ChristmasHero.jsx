import React from "react";
import { motion } from "framer-motion";
import HomeSearchBox from "./HomeSearchBox";

const IMG = "/img/navidad/navidad-hero";

/**
 * Hero navideño del Home: la imagen de campaña se ve completa (ya trae su propio título)
 * y debajo, sobre azul nocturno con nieve, el título de siempre + el buscador.
 * Recibe la API de `useHomeSearch` vía `s` (la maneja `HomeHero`).
 */
export default function ChristmasHero({ s }) {
  return (
    <>
      <div className="xmas-hero-banner">
        <picture>
          <source
            type="image/webp"
            srcSet={`${IMG}-960.webp 960w, ${IMG}-1600.webp 1600w, ${IMG}-2560.webp 2560w`}
            sizes="100vw"
          />
          <img
            src={`${IMG}-1600.jpg`}
            alt="Infocasa, La llave de la Navidad. Campaña de Navidad 2026: esta Navidad, que todos los sueños encuentren su hogar."
            width="2560"
            height="1440"
            fetchpriority="high"
            decoding="async"
            className="block w-full h-auto"
          />
        </picture>
      </div>

      <div className="xmas-night relative overflow-hidden px-6 lg:px-12 pt-12 pb-20 md:pt-16 md:pb-24">
        <div className="xmas-snow" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center text-left">
          <div className="lg:col-span-7 space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-black text-white leading-tight"
            >
              Encontrá tu próximo <br className="hidden md:block" /> hogar con <span className="xmas-gold-text">Infocasa</span>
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
          <div className="lg:col-span-5 w-full xmas-search">
            <HomeSearchBox s={s} />
          </div>
        </div>
      </div>
    </>
  );
}
