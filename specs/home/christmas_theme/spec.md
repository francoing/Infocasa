# Spec — Tema navideño + imagen de campaña en el Home (v1.10)

**Tier:** 2/3 (visual, sin lógica de negocio ni cambios de API). **Estado:** ✅ implementado 2026-12-05.

## Pedido
"Añadí esta imagen en el fondo del home, y quiero que tengamos un tema navideño para Infocasa."

## Decisiones
- Imagen de campaña ("La llave de la Navidad", 3840×2160, con texto propio). Iteraciones del usuario (2026-12-05): primero banner completo (rechazado: "que aparezca de fondo nomás"), luego fondo con velo verde (rechazado: "se ve horrendo con el degradé verde y esa línea amarilla"). **Final:** fondo **limpio** (sin velos, degradés ni bordes) y **completo**: desde `xl` el hero tiene proporción 16:9 con la imagen de fondo (no recorta) y el título/buscador encima, siguiendo la captura de referencia del usuario; debajo de `xl` la imagen entera arriba y el contenido debajo (no entra encima sin taparla).
- Optimización: `image-set` WebP 1600 / 2560 + JPG 1600 (`public/img/navidad/`). 12,7 MB → 196–412 KB.
- Buscador navideño: borde dorado, nieve en el borde superior y ramitas de pino con esfera en las esquinas.
- Guirnalda (`ChristmasGarland`): muérdago, pino nevado, cinta roja con moño y esferas, separando el hero de "Propiedades destacadas".
- Header: rojo con degradé a bordó, logo y textos en blanco, franja dorada con nieve (`ChristmasHeaderTrim`), "Publicar propiedad" en dorado. Footer gris oscuro → negro. El resto de las páginas no se rediseña. Paleta: rojo Infocasa, bordó `#7a0618`, dorado `#f5c542`, gris oscuro `#1f1f1f`, negro `#0a0a0a`, blanco nieve (pedido 2026-12-05: sin verde oscuro ni azul oscuro de fondo; el pino de las decoraciones sigue verde).
- **Gorrito en fotos de perfil** (pedido 2026-12-05): `SantaHat` en todos los avatares visibles en dashboard, home, marketplace y ficha (header `UserMenu`, `PropertyCard`, `PropertyContactForm`, `AdminUsersTab`, `ProfileAvatarCard`). También sobre el círculo con la inicial cuando no hay foto.
- **Nieve muy leve en todas las páginas** (pedido 2026-12-05: "un muuuy leve efecto"): `Snowfall` en `Layout`, pocos copos chicos, lentos y semitransparentes; no capta clics; oculta con `prefers-reduced-motion`.
- **Logo navideño** (pedido 2026-12-05): PNG del usuario recortado y sin fondo, se usa como logo en todo el sitio con el tema activo.
- **Campanitas en los botones** (pedido 2026-12-05): suaves y bajitas, sintetizadas; solo tras el primer clic, solo con el tema activo; se silencian con el botón de campana del header o del menú mobile (se recuerda).
- Nieve más realista y que no moleste (pedido 2026-12-05): canvas con profundidad, vaivén y viento suave, pocos copos. Botón para desactivarla (copo en el header; "Nieve: sí/no" en el menú mobile), se recuerda.
- **Apagado:** un único flag `CHRISTMAS_THEME.enabled` en `src/lib/seasonalTheme.js`; además se apaga solo después de `until` (2027-01-07). Apagado, todo vuelve exactamente al diseño anterior.
- Accesibilidad: la imagen tiene texto alternativo con la frase de la campaña; guirnalda, franja y nieve son `aria-hidden` y se detienen con `prefers-reduced-motion`.

## Criterios de aceptación
- [x] Con el flag activo y dentro de la fecha, el hero del Home muestra la imagen limpia y completa y el buscador funciona igual (incluido el gate de ubicación).
- [x] Header rojo→bordó con franja dorada y nieve, y footer gris oscuro/negro en todas las páginas con `Layout`.
- [x] Buscador navideño y guirnalda bajo el hero.
- [x] `enabled: false` o fecha > `until` → diseño anterior sin cambios.
- [x] Avatares con gorrito en header, tarjetas, ficha, usuarios admin y perfil; sin gorrito con el tema apagado.
- [x] Tests: `helpers/seasonalTheme`, `components/ChristmasTheme`, `components/SantaHat`.
- [x] Logo navideño con el tema activo; campanitas silenciables; tests `components/LayoutChristmas`, `helpers/christmasSounds`.
- [x] Nieve en canvas con profundidad y botón para desactivarla (se recuerda).
