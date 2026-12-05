import React from "react";
import Snowfall from "./Snowfall";
import { useChristmasPrefs } from "../../hooks/useChristmasPrefs";

/**
 * Efectos globales del tema navideño (los monta `Layout` solo con el tema activo):
 * la nieve, si la persona no la apagó desde la tuerca del header.
 */
export default function ChristmasEffects() {
  const { snow } = useChristmasPrefs();
  return snow ? <Snowfall /> : null;
}
