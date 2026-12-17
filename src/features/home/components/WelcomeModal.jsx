import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, KeyRound, Search, ArrowRight, X, Volume2, VolumeX } from "lucide-react";
import Logo from "../../../common/components/Logo";
import { holdMusic } from "../../../lib/christmasMusic";

// Clave nueva (3.0): quien ya vio la bienvenida anterior ve una vez el pop-up nuevo.
const STORAGE_KEY = "infocasa_welcome_v2_seen";

export const WELCOME_VIDEO = { src: "/video/llave-navidad.mp4", poster: "/video/llave-navidad-poster.webp" };

/** "¿Qué sos?": cada perfil va a su landing. */
const WELCOME_PROFILES = [
  { id: "agency", label: "Inmobiliaria", hint: "Publicá tu cartera y sumá consultas", to: "/plan-fundador", icon: Building2 },
  { id: "owner", label: "Dueño directo", hint: "Vendé o alquilá sin intermediarios", to: "/publicar-gratis", icon: KeyRound },
  { id: "buyer", label: "Interesado", hint: "Busco casa, depto o terreno", to: "/interesados", icon: Search },
];

const hasSeenWelcome = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const markWelcomeSeen = () => {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Sin storage (modo privado/bloqueado): se vuelve a mostrar en la próxima visita.
  }
};

function WelcomeVideo() {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => () => holdMusic(false), []);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    if (ref.current) {
      ref.current.muted = next;
      if (!next) ref.current.play?.()?.catch?.(() => {});
    }
    holdMusic(!next);
  };

  return (
    <div className="relative mx-auto h-[38vh] max-h-[340px] aspect-[9/16] overflow-hidden rounded-2xl bg-black shadow-lg sm:h-[44vh] lg:mx-0 lg:h-[min(72vh,620px)] lg:max-h-none lg:rounded-none lg:shadow-none">
      <video
        ref={ref}
        src={WELCOME_VIDEO.src}
        poster={WELCOME_VIDEO.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
        aria-label="Video de Infocasa: La llave de la Navidad"
      />
      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? "Activar sonido del video" : "Silenciar video"}
        aria-pressed={!muted}
        className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm hover:bg-black/75"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>
    </div>
  );
}

/**
 * WelcomeModal — pop-up del Home (3.0): video de Infocasa + "¿Qué sos?" (Inmobiliaria, Dueño
 * directo, Interesado), cada opción lleva a su landing.
 *
 * Se muestra UNA vez por navegador (flag en localStorage) y solo cuando `enabled` es true
 * (el Home lo desactiva para usuarios logueados). Cualquier cierre o elección marca el flag.
 */
export default function WelcomeModal({ enabled = true }) {
  const [open, setOpen] = useState(() => enabled && !hasSeenWelcome());

  useEffect(() => {
    if (!enabled) setOpen(false);
  }, [enabled]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    markWelcomeSeen();
    holdMusic(false);
    setOpen(false);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-[420px] lg:max-w-[860px] max-h-[94dvh] overflow-y-auto lg:overflow-hidden lg:flex"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar"
              className="absolute top-3 right-3 z-10 p-2 bg-white/90 hover:bg-slate-100 rounded-full shadow-sm transition-colors"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>

            <div className="px-4 pt-4 lg:p-0 lg:shrink-0">
              <WelcomeVideo />
            </div>

            <div className="px-5 pt-4 pb-5 sm:px-7 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:px-10 lg:py-10">
              <Logo tight className="hidden lg:block mb-6 w-auto !h-10" />
              <h2 id="welcome-modal-title" className="text-2xl lg:text-4xl font-black text-slate-900 text-center lg:text-left">
                ¿Qué sos?
              </h2>
              <p className="mt-1 mb-4 lg:mb-6 text-sm lg:text-base text-slate-500 text-center lg:text-left">
                Contanos y te mostramos lo que Infocasa tiene para vos.
              </p>
              <div className="space-y-2.5">
                {WELCOME_PROFILES.map(({ id, label, hint, to, icon: Icon }) => (
                  <Link
                    key={id}
                    to={to}
                    onClick={close}
                    className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition-all hover:border-red-200 hover:bg-red-50 active:scale-[0.99]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ffda31]" style={{ color: "#1f1f1f" }}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-black text-slate-900">{label}</span>
                      <span className="block truncate text-xs font-medium text-slate-500">{hint}</span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={close}
                className="mt-4 w-full py-2.5 text-slate-500 rounded-xl font-bold text-sm hover:bg-slate-100 transition-all"
              >
                Seguir explorando
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
