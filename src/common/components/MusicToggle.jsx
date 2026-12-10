import React from "react";
import { Music, VolumeX } from "lucide-react";
import { useChristmasPrefs } from "../../hooks/useChristmasPrefs";

/**
 * Botón flotante SIN marco (solo el ícono) para silenciar / volver a poner la música navideña.
 * Queda fijo abajo a la izquierda mientras se navega; la elección se recuerda.
 */
export default function MusicToggle() {
  const { music, toggleMusic } = useChristmasPrefs();
  const label = music ? "Silenciar música navideña" : "Activar música navideña";
  return (
    <button
      type="button"
      onClick={toggleMusic}
      aria-label={label}
      aria-pressed={music}
      title={label}
      data-testid="music-toggle"
      className="xmas-music-toggle above-tabbar fixed bottom-5 left-4 z-40 p-1 bg-transparent border-0 transition-transform hover:scale-110 active:scale-95"
    >
      {music ? <Music className="w-7 h-7" /> : <VolumeX className="w-7 h-7" />}
    </button>
  );
}
