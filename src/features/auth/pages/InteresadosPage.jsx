import React from "react";
import { Link } from "react-router-dom";
import {
  Search, Map, Bell, MessageCircle, Heart, SlidersHorizontal, ArrowRight, BookOpen, Images,
} from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";

const BENEFITS = [
  { icon: Search, title: "Todo en un lugar", text: "Casas, departamentos, terrenos y locales del NOA, de inmobiliarias y de dueños directos." },
  { icon: Images, title: "Mirá antes de entrar", text: "Pasá las fotos de cada propiedad desde el listado, sin abrir cada aviso." },
  { icon: Map, title: "Buscá en el mapa", text: "Recorré el mapa a pantalla completa y encontrá lo que hay en la zona que te gusta." },
  { icon: MessageCircle, title: "Contacto directo", text: "Consultá por WhatsApp a la inmobiliaria o al dueño, sin vueltas." },
];

const STEPS = [
  { icon: SlidersHorizontal, title: "Filtrá a tu medida", text: "Operación, precio, ambientes, zona y mucho más." },
  { icon: Heart, title: "Guardá tus favoritas", text: "Con tu cuenta gratis guardás las que más te gustan para compararlas." },
  { icon: Bell, title: "Te avisamos", text: "Creá una alerta y te avisamos cuando se publica algo como lo que buscás." },
];

/** CTA final según quién navega: invitado → crear cuenta; interesado → alerta; resto → buscar. */
export function interesadosCta(user) {
  if (!user) return { to: "/register", label: "Crear mi cuenta gratis" };
  if (user.role === "buyer") return { to: "/dashboard/search-alerts/create", label: "Crear una alerta de búsqueda" };
  return { to: "/search", label: "Buscar propiedades" };
}

/**
 * Landing para quienes buscan propiedad ("Soy interesado"): par de las landings de dueño
 * directo (/publicar-gratis) e inmobiliaria (/plan-fundador). Pública, también con sesión.
 */
export default function InteresadosPage() {
  const { user } = useAuth();
  const cta = interesadosCta(user);

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <section
        className="relative w-full min-h-[440px] lg:min-h-[540px] flex items-center bg-[#1f1f1f] bg-cover bg-center overflow-hidden"
        style={{ backgroundImage: "url('/img/321779741.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#1f1f1f] via-[#1f1f1f]/85 to-[#1f1f1f]/20" aria-hidden="true" />
        <div className="relative max-w-6xl mx-auto w-full px-6 py-12 z-10">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 bg-[#ffda31] px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase" style={{ color: "#1f1f1f" }}>
              <Search className="w-4 h-4" /> Para quienes buscan
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-[1.1] tracking-tight text-white">
              ¿Buscás tu próximo hogar en <span className="text-[#ffda31]">Tucumán</span>?
            </h1>
            <p className="text-lg md:text-xl text-slate-200 font-medium max-w-xl">
              Encontrá propiedades en venta y alquiler en todo el NOA, compará con fotos y mapa, y hablá directo con quien publica.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/search"
                className="inline-flex items-center justify-center gap-2 bg-[#ff0019] text-white px-7 py-4 rounded-xl font-black text-base hover:bg-red-700 transition-all shadow-xl shadow-red-500/20"
              >
                Buscar propiedades <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 px-7 py-4 rounded-xl font-black text-base hover:bg-slate-100 transition-all"
              >
                <Map className="w-5 h-5" /> Explorar el mapa
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-16 px-6 max-w-6xl mx-auto w-full">
        <h2 className="text-3xl md:text-4xl font-black text-center text-slate-900 mb-10 md:mb-12">
          Buscar en Infocasa es más simple
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="space-y-3">
              <div className="w-16 h-16 mx-auto text-[#ff0019] flex items-center justify-center"><Icon className="w-11 h-11" /></div>
              <h3 className="font-black text-lg text-slate-900">{title}</h3>
              <p className="text-slate-500 text-sm font-medium">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-14 md:py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-black text-center text-slate-900 mb-10">Cómo funciona</h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ffda31] font-black" style={{ color: "#1f1f1f" }}>{i + 1}</span>
                  <Icon className="w-6 h-6 text-slate-400" />
                </div>
                <h3 className="font-black text-lg text-slate-900 mb-1">{title}</h3>
                <p className="text-slate-500 text-sm font-medium">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-14 md:py-16 px-6">
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#1f1f1f] p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Empezá a buscar hoy</h2>
          <p className="text-slate-300 font-medium mb-7 max-w-xl mx-auto">
            Es gratis. Guardá favoritas, creá alertas y consultá directo a quien publica.
          </p>
          <Link
            to={cta.to}
            className="inline-flex items-center justify-center gap-2 bg-[#ff0019] text-white px-8 py-4 rounded-xl font-black text-base hover:bg-red-700 transition-all"
          >
            {cta.label} <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="mt-8 text-sm text-slate-400 font-medium inline-flex items-center gap-2 justify-center">
            <BookOpen className="w-4 h-4" /> ¿Te mudás o vas a refaccionar?{" "}
            <Link to="/guia" className="font-bold text-[#ffda31] hover:underline">Conocé la InfoCasa Guía</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
