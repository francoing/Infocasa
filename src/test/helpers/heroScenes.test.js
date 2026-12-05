import { describe, expect, it } from "vitest";
import { ROTATE_MS, SCENES, getSceneIndex, nextIndex, sceneForHour, setSceneIndex, showNextScene, subscribeScenes } from "../../lib/heroScenes";

describe("heroScenes", () => {
  it("tres fondos que rotan cada 5 minutos", () => {
    expect(SCENES.map((s) => s.id)).toEqual(["dia", "tarde", "noche"]);
    expect(ROTATE_MS).toBe(300000);
    expect(nextIndex(2)).toBe(0);
  });

  it("arranca según la hora del día", () => {
    expect(sceneForHour(10)).toBe(0);
    expect(sceneForHour(18)).toBe(1);
    expect(sceneForHour(23)).toBe(2);
    expect(sceneForHour(3)).toBe(2);
  });

  it("cambiar fondo avisa a los suscriptos", () => {
    let calls = 0;
    const off = subscribeScenes(() => calls++);
    setSceneIndex(2);
    showNextScene();
    expect(getSceneIndex()).toBe(0);
    off();
    expect(calls).toBe(2);
  });
});
