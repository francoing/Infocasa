import { useCallback, useSyncExternalStore } from "react";
import { readPref, subscribePrefs, writePref } from "../lib/christmasPrefs";

/**
 * Nieve del tema navideño (on/off): estado compartido entre la tuerca del header
 * (`SettingsMenu`) y la capa de efectos (`ChristmasEffects`); todos se enteran al instante.
 */
export function useChristmasPrefs() {
  const snow = useSyncExternalStore(subscribePrefs, () => readPref("snow"), () => true);
  const toggleSnow = useCallback(() => writePref("snow", !readPref("snow")), []);
  return { snow, toggleSnow };
}
