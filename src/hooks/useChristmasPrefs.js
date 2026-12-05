import { useCallback, useSyncExternalStore } from "react";
import { readPref, subscribePrefs, writePref } from "../lib/christmasPrefs";

/**
 * Nieve y campanitas del tema navideño: estado compartido entre el header, el menú mobile
 * y la capa de efectos (todos se enteran al instante cuando cambia).
 */
export function useChristmasPrefs() {
  const snow = useSyncExternalStore(subscribePrefs, () => readPref("snow"), () => true);
  const sound = useSyncExternalStore(subscribePrefs, () => readPref("sound"), () => true);
  const toggleSnow = useCallback(() => writePref("snow", !readPref("snow")), []);
  const toggleSound = useCallback(() => writePref("sound", !readPref("sound")), []);
  return { snow, sound, toggleSnow, toggleSound };
}
