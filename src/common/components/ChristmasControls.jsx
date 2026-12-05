import React from "react";
import { Bell, BellOff, Snowflake } from "lucide-react";
import { useChristmasPrefs } from "../../hooks/useChristmasPrefs";
import { cn } from "../../lib/utils";

const STYLES = {
  // header rojo: íconos blancos redondos
  header: {
    wrap: "inline-flex items-center gap-1",
    btn: "inline-flex items-center justify-center w-10 h-10 rounded-full text-white hover:bg-white/20 transition-colors",
    off: "opacity-60",
  },
  // menú mobile (fondo claro): botones con texto
  menu: {
    wrap: "flex gap-2",
    btn: "flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-[#4a4a49] bg-slate-100 hover:bg-slate-200 transition-colors",
    off: "opacity-60",
  },
};

/** Botones del tema navideño: apagar/prender la nieve y las campanitas (se recuerda la elección). */
export default function ChristmasControls({ variant = "header", className = "" }) {
  const { snow, sound, toggleSnow, toggleSound } = useChristmasPrefs();
  const st = STYLES[variant] ?? STYLES.header;
  const withText = variant === "menu";
  const snowLabel = snow ? "Desactivar la nieve" : "Activar la nieve";
  const soundLabel = sound ? "Silenciar sonidos navideños" : "Activar sonidos navideños";

  return (
    <div className={cn(st.wrap, className)}>
      <button
        type="button"
        onClick={toggleSnow}
        aria-label={snowLabel}
        aria-pressed={snow}
        title={snowLabel}
        data-no-sound
        className={cn(st.btn, !snow && st.off)}
      >
        <span className="relative inline-flex">
          <Snowflake className="w-5 h-5" />
          {!snow && <span className="absolute left-1/2 top-1/2 h-[2px] w-6 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded bg-current" />}
        </span>
        {withText && (snow ? "Nieve: sí" : "Nieve: no")}
      </button>
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundLabel}
        aria-pressed={sound}
        title={soundLabel}
        data-no-sound
        className={cn(st.btn, !sound && st.off)}
      >
        {sound ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
        {withText && (sound ? "Sonidos: sí" : "Sonidos: no")}
      </button>
    </div>
  );
}
