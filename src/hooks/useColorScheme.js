import { useCallback, useEffect, useState } from "react";
import { applyScheme, getInitialScheme, readSavedScheme, saveScheme } from "../lib/colorScheme";

/**
 * Modo nocturno: estado + alternar. Recuerda la elección (localStorage) y, mientras el usuario
 * no elija, sigue la preferencia del sistema en vivo.
 */
export function useColorScheme() {
  const [scheme, setScheme] = useState(() => getInitialScheme());

  useEffect(() => {
    applyScheme(scheme);
  }, [scheme]);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq?.addEventListener) return undefined;
    const onChange = (e) => {
      if (!readSavedScheme()) setScheme(e.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    setScheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      saveScheme(next);
      return next;
    });
  }, []);

  return { scheme, isDark: scheme === "dark", toggle };
}
