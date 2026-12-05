import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MUSIC_SRC, MUSIC_VOLUME, armMusicOnFirstGesture, resetMusicForTests, syncMusic } from "../../lib/christmasMusic";
import { writePref } from "../../lib/christmasPrefs";

class FakeAudio {
  static last = null;
  constructor(src) {
    this.src = src;
    this.paused = true;
    FakeAudio.last = this;
  }
  play = vi.fn(() => {
    this.paused = false;
    return Promise.resolve();
  });
  pause = vi.fn(() => {
    this.paused = true;
  });
}

describe("christmasMusic", () => {
  beforeEach(() => {
    localStorage.clear();
    resetMusicForTests();
    FakeAudio.last = null;
    vi.stubGlobal("Audio", FakeAudio);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("no suena antes del primer gesto; arranca bajito y en loop con el primer clic", () => {
    syncMusic();
    expect(FakeAudio.last).toBeNull();
    const off = armMusicOnFirstGesture(document);
    document.dispatchEvent(new Event("pointerdown"));
    off();
    expect(FakeAudio.last.src).toBe(MUSIC_SRC);
    expect(FakeAudio.last.loop).toBe(true);
    expect(FakeAudio.last.volume).toBe(MUSIC_VOLUME);
    expect(FakeAudio.last.play).toHaveBeenCalledTimes(1);
  });

  it("silenciada no arranca, y al silenciar se pausa", () => {
    writePref("music", false);
    const off = armMusicOnFirstGesture(document);
    document.dispatchEvent(new Event("keydown"));
    expect(FakeAudio.last).toBeNull();
    writePref("music", true);
    syncMusic();
    expect(FakeAudio.last.play).toHaveBeenCalled();
    writePref("music", false);
    syncMusic();
    expect(FakeAudio.last.pause).toHaveBeenCalled();
    off();
  });
});
