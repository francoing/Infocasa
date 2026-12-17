// Música navideña de fondo (tema navideño): caja de música con "Jingle Bells" (J. L. Pierpont,
// 1857) y "We Wish You a Merry Christmas" (tradicional), ambas de DOMINIO PÚBLICO; arreglo y
// síntesis propios de Infocasa (sin samples de terceros). Archivo: public/audio/navidad-caja-musical.mp3.
//
// Un único <audio> para todo el sitio (fuera de React): sigue sonando al cambiar de página.
// Los navegadores no dejan reproducir audio sin un gesto de la persona, así que arranca con
// su primer clic/tecla si la música está activada (preferencia "music" en christmasPrefs).

import { readPref } from "./christmasPrefs";

export const MUSIC_SRC = "/audio/navidad-caja-musical.mp3";
export const MUSIC_VOLUME = 0.22;

let audio = null;
let interacted = false;
let held = false;

function getAudio() {
  if (audio) return audio;
  if (typeof Audio === "undefined") return null;
  audio = new Audio(MUSIC_SRC);
  audio.loop = true;
  audio.volume = MUSIC_VOLUME;
  audio.preload = "none";
  return audio;
}

/** Reproduce o pausa según la preferencia (solo reproduce después del primer gesto). */
export function syncMusic() {
  const enabled = readPref("music");
  if (!enabled || held) {
    audio?.pause();
    return;
  }
  if (!interacted) return;
  const a = getAudio();
  if (!a || !a.paused) return;
  try {
    const p = a.play();
    p?.catch?.(() => {
      /* bloqueado por el navegador: se reintenta en el próximo gesto */
      interacted = false;
    });
  } catch {
    interacted = false;
  }
}

/** Pausa la música mientras suena otro audio (p. ej. el video del pop-up con sonido). */
export function holdMusic(on) {
  held = Boolean(on);
  syncMusic();
}

/** Espera el primer gesto de la persona para arrancar. Devuelve la función de limpieza. */
export function armMusicOnFirstGesture(doc = globalThis.document) {
  if (!doc) return () => {};
  const onGesture = () => {
    interacted = true;
    syncMusic();
  };
  doc.addEventListener("pointerdown", onGesture, true);
  doc.addEventListener("keydown", onGesture, true);
  return () => {
    doc.removeEventListener("pointerdown", onGesture, true);
    doc.removeEventListener("keydown", onGesture, true);
  };
}

/** Para tests: vuelve al estado inicial. */
export function resetMusicForTests() {
  held = false;
  audio?.pause?.();
  audio = null;
  interacted = false;
}
