import React from "react";
import Snowfall from "./Snowfall";
import { useChristmasPrefs } from "../../hooks/useChristmasPrefs";
import { useChristmasButtonSounds } from "../../hooks/useChristmasButtonSounds";

/**
 * Efectos globales del tema navideño (los monta `Layout` solo con el tema activo):
 * nieve (si la persona no la apagó) y campanitas de los botones.
 */
export default function ChristmasEffects() {
  const { snow } = useChristmasPrefs();
  useChristmasButtonSounds(true);
  return snow ? <Snowfall /> : null;
}
