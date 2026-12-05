import { describe, expect, it } from "vitest";
import {
  BELL_NOTES,
  SOUND_VOLUME,
  findSoundTarget,
  pickNote,
} from "../../lib/christmasSounds";
import { readPref, subscribePrefs, writePref } from "../../lib/christmasPrefs";

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

describe("christmasSounds", () => {
  it("nieve y sonido vienen activados y recuerdan la elección", () => {
    const s = memoryStorage();
    expect(readPref("snow", s)).toBe(true);
    expect(readPref("sound", s)).toBe(true);
    writePref("snow", false, s);
    expect(readPref("snow", s)).toBe(false);
    expect(readPref("sound", s)).toBe(true);
    writePref("snow", true, s);
    expect(readPref("snow", s)).toBe(true);
  });

  it("avisa a los suscriptos cuando cambia una preferencia", () => {
    let calls = 0;
    const off = subscribePrefs(() => calls++);
    writePref("sound", false, memoryStorage());
    off();
    writePref("sound", true, memoryStorage());
    expect(calls).toBe(1);
  });

  it("el volumen es bajo", () => {
    expect(SOUND_VOLUME).toBeLessThanOrEqual(0.08);
  });

  it("rota las notas", () => {
    expect(pickNote(0)).toBe(BELL_NOTES[0]);
    expect(pickNote(BELL_NOTES.length)).toBe(BELL_NOTES[0]);
    expect(pickNote(1)).toBe(BELL_NOTES[1]);
  });

  it("solo botones habilitados disparan sonido", () => {
    document.body.innerHTML = `
      <button id="ok"><span id="inner">Hola</span></button>
      <button id="off" disabled>No</button>
      <button id="mute" data-no-sound>Mute</button>
      <a id="link" href="/x">Link</a>
      <div id="role" role="button">Rol</div>`;
    const $ = (id) => document.getElementById(id);
    expect(findSoundTarget($("inner"))).toBe($("ok"));
    expect(findSoundTarget($("role"))).toBe($("role"));
    expect(findSoundTarget($("off"))).toBeNull();
    expect(findSoundTarget($("mute"))).toBeNull();
    expect(findSoundTarget($("link"))).toBeNull();
    expect(findSoundTarget(null)).toBeNull();
  });
});
