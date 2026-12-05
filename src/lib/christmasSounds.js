// Sonidos navideños de los botones (tema navideño). Campanitas sintetizadas con Web Audio:
// sin archivos, muy cortas y a volumen bajo. El AudioContext se crea recién en el primer clic
// del usuario, así nunca suena nada antes de que la persona interactúe.

const SOUND_KEY = "infocasa_xmas_sound";

/** Volumen máximo (ganancia) de cada campanita: bajito a propósito. */
export const SOUND_VOLUME = 0.05;

/** Notas de "cascabel" (Hz): se elige una distinta en cada clic para que no canse. */
export const BELL_NOTES = [1318.5, 1568, 1760, 2093];

const CLICKABLE = 'button, [role="button"], input[type="submit"], input[type="button"]';

/** true salvo que el usuario haya silenciado los sonidos. */
export function isSoundEnabled(storage = globalThis.localStorage) {
  try {
    return storage?.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled, storage = globalThis.localStorage) {
  try {
    storage?.setItem(SOUND_KEY, enabled ? "on" : "off");
  } catch {
    /* sin storage: no se recuerda la elección */
  }
}

/** Devuelve el botón clickeado (o null) si el clic merece sonido. Ignora deshabilitados. */
export function findSoundTarget(target) {
  const el = target?.closest?.(CLICKABLE);
  if (!el) return null;
  if (el.disabled || el.getAttribute("aria-disabled") === "true") return null;
  if (el.hasAttribute("data-no-sound")) return null;
  return el;
}

/** Elige la nota del clic n (rota por las notas). */
export function pickNote(n) {
  return BELL_NOTES[Math.abs(n) % BELL_NOTES.length];
}

let ctx = null;

function getContext() {
  if (ctx) return ctx;
  const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

/** Toca una campanita suave (fundamental + armónico brillante, caída rápida). */
export function playBell(frequency) {
  const audio = getContext();
  if (!audio) return;
  if (audio.state === "suspended") audio.resume?.();
  const now = audio.currentTime;
  const master = audio.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(SOUND_VOLUME, now + 0.01);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
  master.connect(audio.destination);

  [
    [1, 1],
    [2.76, 0.35], // parcial inarmónico típico de campana
    [5.4, 0.12],
  ].forEach(([ratio, level]) => {
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency * ratio, now);
    g.gain.setValueAtTime(level, now);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.65);
  });
}
