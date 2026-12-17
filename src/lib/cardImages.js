/**
 * Fotos que se pueden pasar desde la tarjeta de una propiedad, sin entrar a la ficha:
 * la portada primero y después el resto en el orden de la galería, sin repetidas.
 * Acepta las dos formas que llegan de la API: `images` ([{ url, is_cover }]) o
 * `imageUrls` (lista de URLs, mapa); si no hay ninguna, la imagen principal.
 */
export function cardImageUrls(property, max = 12) {
  if (!property) return [];
  const list = Array.isArray(property.images) ? property.images.filter((img) => img?.url) : [];
  const cover = list.find((img) => img.is_cover);
  const ordered = cover ? [cover, ...list.filter((img) => img !== cover)] : list;
  const urls = ordered.map((img) => img.url);
  if (Array.isArray(property.imageUrls)) urls.push(...property.imageUrls.filter(Boolean));
  if (urls.length === 0 && property.imageUrl) urls.push(property.imageUrl);
  return [...new Set(urls)].slice(0, max);
}

/** Índice siguiente/anterior dando la vuelta (de la última pasa a la primera y al revés). */
export const stepIndex = (index, delta, total) => (total > 0 ? (index + delta + total) % total : 0);
