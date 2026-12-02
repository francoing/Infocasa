/**
 * Helpers puros del panel de métricas del admin (spec `specs/admin/metrics/spec.md`).
 */

export const SOURCE_LABELS = {
  direct: "Directo",
  google: "Google",
  facebook: "Facebook",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  tiktok: "TikTok",
  youtube: "YouTube",
  twitter: "X / Twitter",
  linkedin: "LinkedIn",
  other_search: "Otros buscadores",
  ads: "Publicidad paga",
  qr: "Código QR",
  email: "Email",
  campaign: "Campaña",
  referral: "Otros sitios",
};

export const DEVICE_LABELS = { mobile: "Celular", tablet: "Tablet", desktop: "Computadora" };

export const CHANNEL_LABELS = { form: "Formulario", whatsapp: "WhatsApp", phone: "Teléfono" };

export const OPERATION_LABELS = {
  sale: "Venta",
  rent: "Alquiler",
  temporary_rent: "Alquiler temporario",
  development: "Emprendimiento",
};

export const STATUS_LABELS = {
  draft: "Borrador",
  published: "Publicada",
  paused: "Pausada",
  pending_approval: "En revisión",
  rejected: "Rechazada",
  archived: "Archivada",
};

export const LEAD_STATUS_LABELS = { pending: "Pendiente", contacted: "Contactado", closed: "Cerrado" };

/** 1 = lunes … 7 = domingo (como el backend). */
export const WEEKDAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export const SORT_OPTIONS = [
  { value: "views", label: "Más vistas" },
  { value: "contacts", label: "Más contactos" },
  { value: "leads", label: "Más formularios" },
  { value: "conversion", label: "Mejor conversión" },
];

export const DATE_PRESETS = [
  { days: 7, label: "7 días" },
  { days: 30, label: "30 días" },
  { days: 90, label: "90 días" },
];

/** Fecha local `YYYY-MM-DD`. */
function toIsoDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Rango de los últimos `days` días, incluyendo hoy. */
export function presetRange(days, today = new Date()) {
  const from = new Date(today);
  from.setDate(from.getDate() - (days - 1));
  return { from: toIsoDate(from), to: toIsoDate(today) };
}

/** Quita filtros vacíos para no mandarlos al backend. */
export function cleanParams(params = {}) {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}

export function labelFor(map, key) {
  return map[key] ?? key ?? "Sin dato";
}

export function formatNumber(n) {
  return Number(n || 0).toLocaleString("es-AR");
}

export function formatPercent(n) {
  return `${Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 1 })}%`;
}

/** Variación % contra el período anterior; `null` si no hay base para comparar. */
export function deltaPercent(current, previous) {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/** Fecha corta `dd/mm` para ejes y tooltips. */
export function shortDate(iso) {
  const [, m, d] = String(iso).split("-");
  return d && m ? `${d}/${m}` : iso;
}

/** Celdas del mapa de calor indexadas: `grid[weekday-1][hour]` + el máximo. */
export function heatmapGrid(cells = []) {
  const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  let max = 0;
  for (const { weekday, hour, visits } of cells) {
    if (weekday >= 1 && weekday <= 7 && hour >= 0 && hour <= 23) {
      grid[weekday - 1][hour] = visits;
      max = Math.max(max, visits);
    }
  }
  return { grid, max };
}

/** Hora y día con más visitas (para el titular del mapa de calor). */
export function peakCell(cells = []) {
  return cells.reduce((best, c) => (c.visits > (best?.visits ?? 0) ? c : best), null);
}

/** Participación de cada fila sobre el total (para barras de porcentaje). */
export function withShare(rows = [], field = "visits") {
  const total = rows.reduce((sum, r) => sum + (r[field] || 0), 0);
  return rows.map((r) => ({ ...r, share: total > 0 ? Math.round(((r[field] || 0) / total) * 1000) / 10 : 0 }));
}

export const PLAN_STATUS_LABELS = { active: "Vigente", expired: "Vencido", none: "Sin plan" };

export const PUBLISHER_SORT_OPTIONS = [
  { value: "contacts", label: "Más contactos" },
  { value: "views", label: "Más vistas" },
  { value: "conversion", label: "Mejor conversión" },
  { value: "properties", label: "Más propiedades" },
  { value: "infocoins", label: "Más InfoMonedas usadas" },
  { value: "featured", label: "Más destacadas" },
];

export const PERIOD_OPTIONS = [
  { value: "day", label: "Diario" },
  { value: "week", label: "Semanal" },
  { value: "month", label: "Mensual" },
];

export const KPI_LABELS = {
  visits: "Visitas al sitio",
  visitors: "Visitantes únicos",
  property_views: "Vistas de propiedades",
  contacts: "Contactos",
  leads: "Formularios",
  whatsapp: "Clics en WhatsApp",
  phone: "Clics en teléfono",
  conversion: "Conversión",
  new_properties: "Propiedades publicadas",
  new_users: "Usuarios nuevos",
  new_subscriptions: "Planes pagos contratados",
  infocoins_assigned: "InfoMonedas asignadas",
};

export const CSV_DATASETS = [
  { value: "properties", label: "Propiedades" },
  { value: "publishers", label: "Inmobiliarias" },
  { value: "traffic", label: "Tráfico por día" },
  { value: "leads", label: "Formularios recibidos" },
];

/** Valor de un KPI para mostrar (la conversión va en %). */
export function formatKpi(key, value) {
  return key === "conversion" ? formatPercent(value) : formatNumber(value);
}

/** Rango legible: "01/12" o "23/11 al 29/11". */
export function rangeLabel(range) {
  if (!range) return "";
  return range.from === range.to ? shortDate(range.from) : `${shortDate(range.from)} al ${shortDate(range.to)}`;
}

/** Nombre del CSV si el servidor no lo informa. */
export function csvFilename(dataset, params = {}) {
  return `infocasa-${dataset}${params.from ? `-${params.from}` : ""}${params.to ? `_${params.to}` : ""}.csv`;
}
