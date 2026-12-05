import React, { useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { isSoundEnabled, setSoundEnabled } from "../../lib/christmasSounds";
import { useChristmasButtonSounds } from "../../hooks/useChristmasButtonSounds";

/**
 * Botón del header para silenciar / activar las campanitas de los botones (tema navideño).
 * También monta el listener de las campanitas: `Layout` lo renderiza solo con el tema activo.
 */
export default function ChristmasSoundToggle({ className = "" }) {
  const [enabled, setEnabled] = useState(() => isSoundEnabled());
  useChristmasButtonSounds(true);
  const label = enabled ? "Silenciar sonidos navideños" : "Activar sonidos navideños";

  const toggle = () => {
    const next = !enabled;
    setSoundEnabled(next);
    setEnabled(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={enabled}
      title={label}
      data-no-sound
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-white hover:bg-white/20 transition-colors ${className}`.trim()}
    >
      {enabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
    </button>
  );
}
