import React from "react";
import { Moon, Sun } from "lucide-react";
import { useColorScheme } from "../../hooks/useColorScheme";

/** Botón del header para alternar el modo nocturno. */
export default function ColorSchemeToggle({ className = "" }) {
  const { isDark, toggle } = useColorScheme();
  const label = isDark ? "Activar modo claro" : "Activar modo nocturno";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-[#4a4a49] hover:bg-white/30 transition-colors xmas-on-red ${className}`.trim()}
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
