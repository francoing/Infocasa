// Preferencias del tema navideño que elige la persona (se recuerdan en este navegador):
// nieve y música de fondo, activadas por defecto. Se cambian desde la tuerca del header
// (SettingsMenu) y la música también con el botón flotante (MusicToggle).

const KEYS = { snow: "infocasa_xmas_snow", music: "infocasa_xmas_music" };
const EVENT = "infocasa:xmas-prefs";

/** true salvo que la persona la haya apagado. */
export function readPref(name, storage = globalThis.localStorage) {
  try {
    return storage?.getItem(KEYS[name]) !== "off";
  } catch {
    return true;
  }
}

/** Guarda la preferencia y avisa a los componentes montados (tuerca del header y capa de nieve). */
export function writePref(name, enabled, storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEYS[name], enabled ? "on" : "off");
  } catch {
    /* sin storage: no se recuerda la elección */
  }
  globalThis.dispatchEvent?.(new Event(EVENT));
}

/** Suscripción para useSyncExternalStore (mismo tab + otras pestañas). */
export function subscribePrefs(callback) {
  globalThis.addEventListener?.(EVENT, callback);
  globalThis.addEventListener?.("storage", callback);
  return () => {
    globalThis.removeEventListener?.(EVENT, callback);
    globalThis.removeEventListener?.("storage", callback);
  };
}
