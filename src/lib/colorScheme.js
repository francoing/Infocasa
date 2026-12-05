// Modo nocturno de Infocasa (independiente del tema navideño).
// La elección del usuario se guarda en localStorage; si nunca eligió, se sigue la preferencia
// del sistema (prefers-color-scheme). `index.html` aplica la clase antes de pintar (sin parpadeo).
export const SCHEME_KEY = "infocasa_color_scheme";

const safeStorage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

/** Elección guardada ("dark" | "light") o null si el usuario nunca eligió. */
export function readSavedScheme(storage = safeStorage()) {
  const value = storage?.getItem(SCHEME_KEY);
  return value === "dark" || value === "light" ? value : null;
}

export function saveScheme(scheme, storage = safeStorage()) {
  storage?.setItem(SCHEME_KEY, scheme);
}

/** ¿El sistema prefiere oscuro? */
function systemPrefersDark(win = typeof window !== "undefined" ? window : undefined) {
  return Boolean(win?.matchMedia?.("(prefers-color-scheme: dark)")?.matches);
}

/** Esquema inicial: lo guardado manda; si no hay, el del sistema. */
export function getInitialScheme(storage = safeStorage(), win = typeof window !== "undefined" ? window : undefined) {
  return readSavedScheme(storage) ?? (systemPrefersDark(win) ? "dark" : "light");
}

/** Aplica el esquema al documento (clase `dark` en <html> + color-scheme nativo). */
export function applyScheme(scheme, root = typeof document !== "undefined" ? document.documentElement : null) {
  if (!root) return;
  root.classList.toggle("dark", scheme === "dark");
  root.style.colorScheme = scheme === "dark" ? "dark" : "light";
}
