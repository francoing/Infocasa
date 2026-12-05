import React, { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Moon, Music, Settings, Snowflake } from "lucide-react";
import { cn } from "../../lib/utils";
import { useColorScheme } from "../../hooks/useColorScheme";
import { useChristmasPrefs } from "../../hooks/useChristmasPrefs";
import { useHeroScene } from "../../hooks/useHeroScene";
import { isChristmasThemeActive } from "../../lib/seasonalTheme";

function Switch({ icon: Icon, label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
    >
      <Icon className="w-4 h-4 text-slate-500" />
      <span className="flex-1">{label}</span>
      <span className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors", checked ? "bg-[#ff0019]" : "bg-slate-300")}>
        <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform", checked ? "translate-x-4" : "translate-x-0.5")} />
      </span>
    </button>
  );
}

/**
 * Tuerca del header con las opciones de visualización: modo nocturno y, con el tema navideño
 * activo, nieve, música y "Cambiar fondo" (fondo del inicio: día / tarde / noche).
 * Nieve, música y modo nocturno se recuerdan en este navegador.
 */
export default function SettingsMenu({ buttonClassName = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { isDark, toggle } = useColorScheme();
  const { snow, music, toggleSnow, toggleMusic } = useChristmasPrefs();
  const { scene, next } = useHeroScene();
  const xmas = isChristmasThemeActive();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Opciones"
        aria-haspopup="true"
        aria-expanded={open}
        title="Opciones"
        className={buttonClassName}
      >
        <Settings className={cn("w-5 h-5 transition-transform duration-300", open && "rotate-90")} />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Opciones"
          className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1 shadow-xl z-[70]"
        >
          <p className="px-4 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Opciones</p>
          <Switch icon={Moon} label="Modo nocturno" checked={isDark} onChange={toggle} />
          {xmas && (
            <>
              <Switch icon={Snowflake} label="Nieve" checked={snow} onChange={toggleSnow} />
              <Switch icon={Music} label="Música navideña" checked={music} onChange={toggleMusic} />
              <button
                type="button"
                onClick={next}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-slate-500" />
                <span className="flex-1">Cambiar fondo</span>
                <span className="text-xs font-bold text-slate-400">{scene.label}</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
