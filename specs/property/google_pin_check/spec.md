# Spec: Comparar el pin con Google Maps (google_pin_check)

**Área:** `property` / `dashboard` · **Tier:** 3 · **Estado:** ✅ implementada (3.5) · Back: `properties/google_location_check`

1. En el formulario, con dirección y pin, "Comparar con Google Maps" muestra si coinciden, a qué distancia están o si Google no la encontró. El resultado se borra al cambiar dirección o pin.
2. "Ver la dirección en Google Maps" abre la búsqueda en otra pestaña (enlace público, sin clave).
3. Los avisos con `location_review` llevan la insignia "Revisar ubicación" en el tablero. Al editarlos se muestra la distancia y se puede mover el pin o tocar "El pin está bien". No bloquea guardar otros cambios.
4. El punto de Google **nunca** se dibuja en nuestro mapa (OpenStreetMap) ni se copia al aviso: el back solo devuelve la distancia.

Tests: `GooglePinCheck.test.jsx`, `PropertyRow.test.jsx`.
