import { useEffect, useSyncExternalStore } from "react";
import { ROTATE_MS, SCENES, getSceneIndex, showNextScene, subscribeScenes } from "../lib/heroScenes";

/**
 * Fondo actual del hero navideño. Con `rotate` (lo usa el hero) pasa al siguiente cada 5 minutos;
 * un cambio manual (tuerca → "Cambiar fondo") reinicia la cuenta.
 */
export function useHeroScene({ rotate = false } = {}) {
  const index = useSyncExternalStore(subscribeScenes, getSceneIndex, getSceneIndex);

  useEffect(() => {
    if (!rotate) return undefined;
    const id = setTimeout(showNextScene, ROTATE_MS);
    return () => clearTimeout(id);
  }, [rotate, index]);

  return { index, scene: SCENES[index], next: showNextScene };
}
