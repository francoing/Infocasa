import { describe, expect, it } from "vitest";
import {
  BELL_NOTES,
  SOUND_VOLUME,
  findSoundTarget,
  isSoundEnabled,
  pickNote,
  setSoundEnabled,
} from "../../lib/christmasSounds";

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

describe("christmasSounds", () => {
  it("suena por defecto y recuerda el silencio", () => {
    const s = memoryStorage();
    expect(isSoundEnabled(s)).toBe(true);
    setSoundEnabled(false, s);
    expect(isSoundEnabled(s)).toBe(false);
    setSoundEnabled(true, s);
    expect(isSoundEnabled(s)).toBe(true);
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
