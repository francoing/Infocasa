// Fondos del hero navideño del Home (misma campaña en tres momentos del día). Rotan cada 5
// minutos y se pueden cambiar a mano desde la tuerca del header. Estado compartido en memoria
// (store mínimo para useSyncExternalStore): el hero y la tuerca ven siempre el mismo fondo.

export const SCENES = [
  { id: "dia", label: "Día" },
  { id: "tarde", label: "Tarde" },
  { id: "noche", label: "Noche" },
];

export const ROTATE_MS = 5 * 60 * 1000;

/** Fondo inicial según la hora local: día 7–17 h, tarde 17–20 h, noche el resto. */
export function sceneForHour(hour) {
  if (hour >= 7 && hour < 17) return 0;
  if (hour >= 17 && hour < 20) return 1;
  return 2;
}

export const nextIndex = (i) => (i + 1) % SCENES.length;

let current = sceneForHour(new Date().getHours());
const listeners = new Set();

export const getSceneIndex = () => current;

export function setSceneIndex(i) {
  current = ((i % SCENES.length) + SCENES.length) % SCENES.length;
  listeners.forEach((l) => l());
}

export const showNextScene = () => setSceneIndex(nextIndex(current));

export function subscribeScenes(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
