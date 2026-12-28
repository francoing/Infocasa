// Tema de temporada (Navidad).
// Para APAGAR el tema navideño en todo el sitio: poner `enabled: false`.
// Además se apaga solo después de `until` (inclusive), así no queda colgado en enero.
export const CHRISTMAS_THEME = {
  enabled: false,
  until: "2027-01-07",
};

/** ¿Está activo el tema navideño en esta fecha? Puro, para poder testearlo. */
export function isChristmasThemeActive(now = new Date(), config = CHRISTMAS_THEME) {
  if (!config?.enabled) return false;
  if (!config.until) return true;
  const end = new Date(`${config.until}T23:59:59`);
  return now <= end;
}
