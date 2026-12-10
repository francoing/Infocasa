import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PropertyCard from "../../../common/components/PropertyCard";
import Loader from "../../../common/components/Loader";

/**
 * Propiedades destacadas (primeras 6). En celular van en una fila que se desliza con el dedo
 * (cada tarjeta ocupa ~85% del ancho y asoma la siguiente); desde md, grilla.
 */
export default function FeaturedProperties({ properties = [], loading, error }) {
  const featured = properties.slice(0, 6);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 md:py-24 w-full">
      <div className="flex flex-row justify-between items-end mb-6 md:mb-12 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Propiedades Destacadas</h2>
          <p className="hidden sm:block text-slate-500 mt-2">Las primeras propiedades publicadas en el NOA, con foco en Tucumán.</p>
        </div>
        <Link to="/search" className="shrink-0 inline-flex items-center gap-1 text-sm md:text-base text-blue-600 font-semibold border-b-2 border-blue-600/20 pb-1 hover:border-blue-600 transition-all">
          <span className="md:hidden">Ver todas</span>
          <span className="hidden md:inline">Ver todas las propiedades</span>
          <ArrowRight className="w-4 h-4 md:hidden" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <Loader inline className="py-20" />
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
          Error al cargar las propiedades.
        </div>
      ) : featured.length > 0 ? (
        <div
          data-testid="featured-list"
          className="-mx-4 px-4 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 pb-2 no-scrollbar md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8 md:overflow-visible md:pb-0"
        >
          {featured.map((prop) => (
            <div key={prop.id} className="snap-start shrink-0 w-[85%] sm:w-[60%] md:w-auto">
              <PropertyCard property={prop} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center py-12 text-slate-500 font-medium italic">
          No se encontraron propiedades destacadas.
        </p>
      )}
    </section>
  );
}
