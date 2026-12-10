import React, { useState } from "react";
import { Image as ImageIcon, TrendingDown, Share2, Heart } from "lucide-react";

function PriceDropBadge({ className = "" }) {
  return (
    <div className={`absolute bg-green-500 text-white font-black px-4 py-2 rounded-2xl text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-green-500/20 ${className}`}>
      <TrendingDown className="w-4 h-4" /> Precio Reducido
    </div>
  );
}

/**
 * Celular (< md): fotos de borde a borde que se deslizan con el dedo, con contador "2 / 8".
 * Tocar una foto abre el visor a pantalla completa.
 */
function MobileGallery({ images, hasPriceDrop, onOpen, onShare, onFavorite, isFavorited, favoriteDisabled }) {
  const [current, setCurrent] = useState(0);
  const onScroll = (e) => {
    const el = e.currentTarget;
    setCurrent(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
  };

  return (
    <div className="md:hidden relative -mx-4 sm:-mx-6 mb-6" data-testid="mobile-gallery">
      <div onScroll={onScroll} className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar aspect-[4/3] bg-slate-100">
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => onOpen(i)}
            className="snap-center shrink-0 w-full h-full"
            aria-label={`Ver foto ${i + 1} de ${images.length}`}
          >
            <img src={src} alt={i === 0 ? "Portada" : `Vista ${i}`} loading={i === 0 ? "eager" : "lazy"} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      {hasPriceDrop && <PriceDropBadge className="top-4 left-4" />}
      <div className="absolute top-3 right-3 flex gap-2">
        {onShare && (
          <button type="button" onClick={onShare} aria-label="Compartir" className="h-10 w-10 rounded-full bg-white/90 text-slate-800 shadow-md flex items-center justify-center active:scale-95">
            <Share2 className="h-5 w-5" />
          </button>
        )}
        {onFavorite && (
          <button type="button" onClick={onFavorite} disabled={favoriteDisabled} aria-pressed={!!isFavorited} aria-label={isFavorited ? "Quitar de guardados" : "Guardar"} className="h-10 w-10 rounded-full bg-white/90 text-slate-800 shadow-md flex items-center justify-center active:scale-95">
            <Heart className={`h-5 w-5 ${isFavorited ? "fill-rose-500 text-rose-600" : ""}`} />
          </button>
        )}
      </div>
      <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white tabular-nums">
        {Math.min(current + 1, images.length)} / {images.length}
      </span>
    </div>
  );
}

/** Grilla de portada (hasta 5 imágenes) + badge de rebaja. Abre el lightbox al hacer clic. */
export default function PropertyGalleryGrid({ images, hasPriceDrop, onOpen, onShare, onFavorite, isFavorited, favoriteDisabled }) {
  const tiles = [1, 2, 3, 4]; // secundarias (la principal va aparte)

  return (
    <>
      <MobileGallery
        images={images}
        hasPriceDrop={hasPriceDrop}
        onOpen={onOpen}
        onShare={onShare}
        onFavorite={onFavorite}
        isFavorited={isFavorited}
        favoriteDisabled={favoriteDisabled}
      />
      <div className="hidden md:grid grid-cols-4 gap-4 mb-10 h-[35rem] rounded-[2.5rem] overflow-hidden shadow-md relative group">
        <div className="col-span-2 row-span-2 relative overflow-hidden h-full">
          <img
            src={images[0]}
            alt="Portada"
            className="w-full h-full object-cover hover:scale-105 transition-all duration-700 cursor-pointer"
            onClick={() => onOpen(0)}
          />
          {hasPriceDrop && <PriceDropBadge className="top-6 left-6" />}
        </div>

        {tiles.map((i) => (
          <div key={i} className="relative overflow-hidden h-full">
            <img
              src={images[i] || images[0]}
              alt={`Vista ${i}`}
              className="w-full h-full object-cover hover:scale-105 transition-all duration-700 cursor-pointer"
              onClick={() => onOpen(i % images.length)}
            />
          </div>
        ))}

        <button
          onClick={() => onOpen(0)}
          className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-md text-slate-900 px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-wide hover:bg-white shadow-lg flex items-center gap-2 transition-all active:scale-95 border border-slate-200/50"
        >
          <ImageIcon className="w-4 h-4 text-slate-700" /> Ver {images.length} fotos
        </button>
      </div>
    </>
  );
}
