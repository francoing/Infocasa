/**
 * Catálogo visual de planes: badges, features extra y formato de precio.
 * Compartido por la sección de planes del perfil y el pop-up de planes del tablero.
 */

export const BRAND = {
  red: "#ff0019",
  gold: "#ffda31",
  gray: "#4a4a49",
};

export const PLAN_CONFIG = [
  {
    match: ["fundador", "lanzamiento"],
    badge: "Plan Fundador",
    badgeStyle: { bg: BRAND.gold, color: BRAND.gray },
    icon: "gift",
    promoNote: "Duración: 6 meses",
    extraFeatures: ["Soporte 24/7", "Asignación directa de leads"],
  },
  {
    match: ["inmobiliaria plus premium"],
    extraFeatures: ["Soporte prioritario", "Máxima visibilidad en búsquedas"],
  },
  {
    match: ["inmobiliaria premium"],
    extraFeatures: ["Soporte prioritario", "Mayor visibilidad en búsquedas"],
  },
  {
    match: ["inmobiliaria plus"],
    extraFeatures: ["Soporte 24/7"],
  },
  {
    match: ["profesional premium"],
    badge: "Más Elegido",
    badgeStyle: { bg: BRAND.red, color: "#fff" },
    icon: "crown",
    extraFeatures: ["Soporte prioritario"],
  },
  {
    match: ["profesional plus"],
    extraFeatures: ["Soporte 24/7"],
  },
  {
    match: ["profesional"],
    extraFeatures: ["Soporte 24/7"],
  },
];

export const getPlanConfig = (planName = "") => {
  const name = planName.toLowerCase();
  return (
    PLAN_CONFIG.find((c) => c.match.some((m) => name.includes(m))) || {
      extraFeatures: [],
    }
  );
};

export const buildFeatures = (plan, config) => {
  const features = [];

  const limit = plan.property_limit ?? plan.limit;
  features.push(
    limit
      ? `Hasta ${limit} ${limit === 1 ? "propiedad" : "propiedades"}`
      : "Propiedades ilimitadas"
  );

  if (plan.featured_limit && plan.featured_limit > 0) {
    features.push(
      `Incluye ${plan.featured_limit} ${
        plan.featured_limit === 1 ? "destacada" : "destacadas"
      }`
    );
  } else {
    features.push("Sin destacadas incluidas");
  }

  if (plan.infocoins_grant && plan.infocoins_grant > 0) {
    features.push(`Incluye ${plan.infocoins_grant} InfoMonedas`);
  }

  if (config.extraFeatures) {
    features.push(...config.extraFeatures);
  }

  return features;
};

export const formatPrice = (price) => {
  const num = Number(price);
  if (isNaN(num)) return price;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};
