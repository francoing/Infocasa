import { useEffect } from "react";
import { findSoundTarget, pickNote, playBell } from "../lib/christmasSounds";
import { readPref } from "../lib/christmasPrefs";

const MIN_GAP_MS = 90;

/**
 * Campanita suave al tocar cualquier botón del sitio mientras el tema navideño está activo.
 * Un solo listener delegado (no hay que tocar cada botón). Respeta el silencio guardado
 * (`ChristmasControls`) y no suena antes del primer clic de la persona.
 */
export function useChristmasButtonSounds(active) {
  useEffect(() => {
    if (!active || typeof document === "undefined") return undefined;
    let count = 0;
    let last = 0;
    const onClick = (e) => {
      if (!readPref("sound") || !findSoundTarget(e.target)) return;
      const now = Date.now();
      if (now - last < MIN_GAP_MS) return;
      last = now;
      try {
        playBell(pickNote(count++));
      } catch {
        /* sin audio disponible: el botón funciona igual */
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [active]);
}
