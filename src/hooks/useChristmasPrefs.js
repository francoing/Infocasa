import { useCallback, useSyncExternalStore } from "react";
import { readPref, subscribePrefs, writePref } from "../lib/christmasPrefs";

/**
 * Nieve y música del tema navideño (on/off): estado compartido entre la tuerca del header
 * (`SettingsMenu`), el botón flotante (`MusicToggle`) y `ChristmasEffects`; todos se enteran al instante.
 */
export function useChristmasPrefs() {
  const snow = useSyncExternalStore(subscribePrefs, () => readPref("snow"), () => true);
  const music = useSyncExternalStore(subscribePrefs, () => readPref("music"), () => true);
  const toggleSnow = useCallback(() => writePref("snow", !readPref("snow")), []);
  const toggleMusic = useCallback(() => writePref("music", !readPref("music")), []);
  return { snow, music, toggleSnow, toggleMusic };
}
