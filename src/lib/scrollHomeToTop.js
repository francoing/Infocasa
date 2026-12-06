// Click en el logo: además de ir a "/", vuelve arriba (también si ya estás en el inicio).
// Respeta clicks con modificadores (abrir en otra pestaña, etc.).
export function scrollHomeToTop(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
