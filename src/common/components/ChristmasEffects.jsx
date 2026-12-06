import React, { useEffect } from "react";
import Snowfall from "./Snowfall";
import MusicToggle from "./MusicToggle";
import { useChristmasPrefs } from "../../hooks/useChristmasPrefs";
import { armMusicOnFirstGesture, syncMusic } from "../../lib/christmasMusic";

/**
 * Efectos globales del tema navideño (los monta `Layout` solo con el tema activo): la nieve
 * (si no se apagó), la música de fondo (arranca con el primer gesto de la persona; el audio vive
 * fuera de React y sigue sonando al cambiar de página) y su botón flotante para silenciarla.
 */
export default function ChristmasEffects() {
  const { snow, music } = useChristmasPrefs();

  useEffect(() => armMusicOnFirstGesture(), []);
  useEffect(() => {
    syncMusic();
  }, [music]);

  return (
    <>
      {snow && <Snowfall />}
      <MusicToggle />
    </>
  );
}
