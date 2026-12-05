# Spec — Tema navideño + imagen de campaña en el Home (v1.10)

**Tier:** 2/3 (visual, sin lógica de negocio ni cambios de API). **Estado:** ✅ implementado 2026-12-05.

## Pedido
"Añadí esta imagen en el fondo del home, y quiero que tengamos un tema navideño para Infocasa."

## Decisiones
- La imagen de campaña ("La llave de la Navidad", 3840×2160) ya trae logo, título y frase. Ponerle texto encima la tapaba, así que el hero navideño la muestra **completa** (ancho total, alto proporcional) y debajo, en una franja azul nocturno con nieve, va el título de siempre + el buscador.
- Optimización: WebP 960/1600/2560 + JPG 1600 de respaldo (`public/img/navidad/`), `srcset`/`sizes=100vw`, `fetchpriority="high"` (es el LCP del Home). 12,7 MB → 87–412 KB.
- Alcance del tema: hero del Home + componentes compartidos del `Layout` (guirnalda de luces bajo el header, footer azul nocturno). El resto de las páginas no se rediseña. Paleta: rojo Infocasa, dorado `#f5c542`, azul nocturno `#0b1a3a`, blanco nieve.
- **Apagado:** un único flag `CHRISTMAS_THEME.enabled` en `src/lib/seasonalTheme.js`; además se apaga solo después de `until` (2027-01-07). Apagado, todo vuelve exactamente al diseño anterior.
- Accesibilidad: la imagen tiene `alt` con el texto de la campaña; luces y nieve son `aria-hidden` y se detienen con `prefers-reduced-motion`.

## Criterios de aceptación
- [x] Con el flag activo y dentro de la fecha, el Home muestra la imagen completa y el buscador funciona igual (incluido el gate de ubicación).
- [x] Header con guirnalda y footer azul nocturno en todas las páginas con `Layout`.
- [x] `enabled: false` o fecha > `until` → diseño anterior sin cambios.
- [x] Tests: `helpers/seasonalTheme`, `components/ChristmasTheme`.
