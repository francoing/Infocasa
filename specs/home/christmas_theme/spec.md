# Spec — Tema navideño + imagen de campaña en el Home (v1.10)

**Tier:** 2/3 (visual, sin lógica de negocio ni cambios de API). **Estado:** ✅ implementado 2026-12-05.

## Pedido
"Añadí esta imagen en el fondo del home, y quiero que tengamos un tema navideño para Infocasa."

## Decisiones
- La imagen de campaña ("La llave de la Navidad", 3840×2160) va **de fondo** del hero (pedido del usuario, 2026-12-05: "que aparezca de fondo nomás, adaptada al tamaño que la página requiere, sin romper el home"). `background-size: cover` → se adapta al alto/ancho del hero en cada pantalla (puede recortar bordes). Mismo layout del hero normal (título izquierda, buscador derecha). Velo verde elfo → azul noche para legibilidad.
- Optimización: `image-set` WebP 1600 (móvil/tablet) / 2560 (desktop) + JPG 1600 de respaldo (`public/img/navidad/`). 12,7 MB → 196–412 KB.
- Alcance del tema: hero del Home + componentes compartidos del `Layout` (guirnalda de luces bajo el header, footer verde elfo oscuro). El resto de las páginas no se rediseña. Paleta: rojo Infocasa, dorado `#f5c542`, verde elfo `#14532d` / `#0a2e1e` (pedido del usuario: "como la chaqueta de un elfo"), azul nocturno `#0b1a3a`, blanco nieve.
- **Gorrito en fotos de perfil** (pedido 2026-12-05): `SantaHat` en todos los avatares visibles en dashboard, home, marketplace y ficha (header `UserMenu`, `PropertyCard`, `PropertyContactForm`, `AdminUsersTab`, `ProfileAvatarCard`). También sobre el círculo con la inicial cuando no hay foto.
- **Nieve muy leve en todas las páginas** (pedido 2026-12-05: "un muuuy leve efecto"): `Snowfall` en `Layout`, pocos copos chicos, lentos y semitransparentes; no capta clics; oculta con `prefers-reduced-motion`.
- **Apagado:** un único flag `CHRISTMAS_THEME.enabled` en `src/lib/seasonalTheme.js`; además se apaga solo después de `until` (2027-01-07). Apagado, todo vuelve exactamente al diseño anterior.
- Accesibilidad: el texto de la campaña va en `sr-only`; luces y nieve son `aria-hidden` y se detienen con `prefers-reduced-motion`.

## Criterios de aceptación
- [x] Con el flag activo y dentro de la fecha, el hero del Home muestra la imagen de fondo adaptada a su tamaño y el buscador funciona igual (incluido el gate de ubicación).
- [x] Header con guirnalda y footer verde elfo oscuro en todas las páginas con `Layout`.
- [x] `enabled: false` o fecha > `until` → diseño anterior sin cambios.
- [x] Avatares con gorrito en header, tarjetas, ficha, usuarios admin y perfil; sin gorrito con el tema apagado.
- [x] Tests: `helpers/seasonalTheme`, `components/ChristmasTheme`, `components/SantaHat`.
