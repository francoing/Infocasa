// Textos y cálculos puros del tablero del anunciante (estadísticas simples + duplicadas).

export const STATS_PERIODS = [
  { days: 7, label: "Últimos 7 días" },
  { days: 30, label: "Últimos 30 días" },
  { days: 90, label: "Últimos 3 meses" },
];

const plural = (n, one, many) => (n === 1 ? one : many);

/** Compara con el período anterior en palabras: "12 más que los 30 días anteriores". */
export const changeText = (change, days) => {
  const period = days === 90 ? "los 3 meses anteriores" : `los ${days} días anteriores`;
  if (!change) return `Igual que ${period}`;
  return `${Math.abs(change)} ${change > 0 ? "más" : "menos"} que ${period}`;
};

/** "up" | "down" | "same" para el color de la comparación. */
export const changeTrend = (change) => (change > 0 ? "up" : change < 0 ? "down" : "same");

/** "3 por formulario · 5 por WhatsApp" (omite los canales en 0). */
export const channelsText = ({ form = 0, whatsapp = 0, phone = 0 } = {}) =>
  [
    form && `${form} por formulario`,
    whatsapp && `${whatsapp} por WhatsApp`,
    phone && `${phone} por teléfono`,
  ]
    .filter(Boolean)
    .join(" · ");

/** Consejo cuando hay publicadas sin visitas (null si no hay). */
export const noViewsTip = (count) =>
  count > 0
    ? `${count} ${plural(count, "propiedad publicada no tuvo", "propiedades publicadas no tuvieron")} visitas en este período. Revisá que tengan buenas fotos, un precio actualizado y una descripción completa.`
    : null;

/** Barras de "visitas día por día": altura relativa 0–100 respecto del día con más visitas. */
export const dailyBars = (daily = []) => {
  const max = Math.max(0, ...daily.map((d) => d.views));
  return daily.map((d) => ({ ...d, height: max > 0 ? Math.round((d.views / max) * 100) : 0 }));
};

const DUPLICATE_REASONS = {
  title: "Mismo título",
  description: "Misma descripción",
  address: "Misma dirección",
  price_area: "Mismo precio y superficie",
  map_point: "Mismo lugar en el mapa",
};

export const reasonLabel = (reason) => DUPLICATE_REASONS[reason] ?? reason;

/** Clave estable de un grupo: ids ordenados ("3-8-15"). */
export const groupKey = (group) =>
  [...group.properties.map((p) => p.id)].sort((a, b) => a - b).join("-");

/**
 * Grupos a mostrar: sin los que el usuario marcó "No son duplicadas" y sin las
 * propiedades ya eliminadas en esta sesión (un grupo con menos de 2 desaparece).
 */
export const visibleGroups = (groups = [], dismissed = [], removedIds = []) =>
  groups
    .filter((g) => !dismissed.includes(groupKey(g)))
    .map((g) => ({ ...g, properties: g.properties.filter((p) => !removedIds.includes(p.id)) }))
    .filter((g) => g.properties.length > 1);

export const duplicatesSummary = (count) =>
  count === 0
    ? "No encontramos propiedades repetidas. ¡Todo en orden!"
    : `Encontramos ${count} ${plural(count, "grupo", "grupos")} de propiedades que parecen ser la misma. Revisalas y quedate con una de cada grupo.`;

const STORAGE_PREFIX = "infocasa:duplicadas-descartadas:";

/** Grupos descartados ("No son duplicadas"), guardados en este navegador por usuario. */
export const loadDismissed = (userId) => {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + (userId ?? "anon"));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveDismissed = (userId, keys) => {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + (userId ?? "anon"), JSON.stringify(keys));
  } catch {
    // Sin localStorage (modo privado): el descarte dura solo esta sesión.
  }
};

const OPERATION_LABELS = { sale: "Venta", rent: "Alquiler", temporary_rent: "Temporario", development: "Desarrollo" };
export const operationLabel = (op) => OPERATION_LABELS[op] ?? op ?? "";

const STATUS_LABELS = {
  published: "Publicada",
  paused: "Pausada",
  draft: "Borrador",
  pending_approval: "En revisión",
  rejected: "Rechazada",
};
export const statusLabel = (status) => STATUS_LABELS[status] ?? status ?? "";

export const priceText = (amount, currency) =>
  amount ? `${currency ?? ""} ${Number(amount).toLocaleString("es-AR")}`.trim() : "Sin precio";
