import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { publishTarget } from "../../../lib/siteMenu";

/** Cierre del Home: una sola acción, publicar (lleva directo al paso que corresponde a cada usuario). */
export default function HomeCTA() {
  const { user, isPublisher, isAdmin } = useAuth();
  return (
    <section className="px-4 py-10 sm:px-6 md:py-16">
      <div className="mx-auto flex max-w-[69rem] flex-col items-start justify-between gap-5 rounded-2xl bg-blue-600 px-6 py-8 text-white sm:px-10 md:flex-row md:items-center md:py-10">
        <div>
          <h2 className="text-2xl font-extrabold leading-tight text-balance md:text-3xl">¿Querés vender o alquilar tu propiedad?</h2>
          <p className="mt-2 text-base text-white/90">Publicala en Infocasa y recibí las consultas en tu panel.</p>
        </div>
        <Link
          to={publishTarget({ isAuthenticated: Boolean(user), isPublisher: Boolean(isPublisher || isAdmin) })}
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-[#ffda31] px-7 text-base font-bold text-[#1a1a1a] transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Publicar propiedad
        </Link>
      </div>
    </section>
  );
}
