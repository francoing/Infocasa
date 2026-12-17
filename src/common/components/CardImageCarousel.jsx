import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";
import { stepIndex } from "../../lib/cardImages";

// Las tarjetas son <Link>: las flechas no deben navegar a la ficha.
const stop = (e) => {
  e.preventDefault();
  e.stopPropagation();
};

function Arrow({ side, label, onClick }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        stop(e);
        onClick();
      }}
      className={cn(
        "card-carousel-arrow absolute top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center rounded-full",
        "bg-white/90 text-slate-800 shadow-md hover:bg-white transition-opacity duration-200",
        side === "left" ? "left-2" : "right-2"
      )}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}

/**
 * Fotos de una propiedad con flechas para pasarlas sin entrar a la ficha (tarjetas del inicio,
 * marketplace y relacionadas). En escritorio las flechas aparecen al pasar el mouse; en
 * pantallas táctiles quedan siempre visibles. Solo se carga la foto actual y la siguiente.
 */
export default function CardImageCarousel({ images, alt, className = "", imgClassName = "" }) {
  const [index, setIndex] = useState(0);
  const total = images.length;
  const current = images[Math.min(index, total - 1)] ?? null;
  const next = total > 1 ? images[stepIndex(index, 1, total)] : null;
  const go = (delta) => setIndex((i) => stepIndex(i, delta, total));

  return (
    <div className={cn("card-carousel group/carousel relative h-full w-full", className)} data-testid="card-carousel">
      {current && <img src={current} alt={alt} loading="lazy" className={cn("h-full w-full object-cover", imgClassName)} />}
      {next && <link rel="prefetch" as="image" href={next} />}
      {total > 1 && (
        <>
          <Arrow side="left" label="Foto anterior" onClick={() => go(-1)} />
          <Arrow side="right" label="Foto siguiente" onClick={() => go(1)} />
          <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1" aria-hidden="true">
            {images.slice(0, 7).map((src, i) => (
              <span
                key={src}
                className={cn("h-1.5 rounded-full bg-white shadow transition-all", i === Math.min(index, 6) ? "w-3 opacity-100" : "w-1.5 opacity-60")}
              />
            ))}
          </span>
          <span className="sr-only" aria-live="polite">{`Foto ${index + 1} de ${total}`}</span>
        </>
      )}
    </div>
  );
}
