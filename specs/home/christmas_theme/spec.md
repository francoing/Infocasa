# Spec — Tema navideño + imagen de campaña en el Home (v1.10)

**Tier:** 2/3 (visual, sin lógica de negocio ni cambios de API). **Estado:** ✅ implementado 2026-12-05.

## Pedido
"Añadí esta imagen en el fondo del home, y quiero que tengamos un tema navideño para Infocasa."

## Decisiones
- Imagen de campaña ("La llave de la Navidad", 3840×2160, con texto propio). Iteraciones del usuario (2026-12-05): primero banner completo (rechazado: "que aparezca de fondo nomás"), luego fondo con velo verde (rechazado: "se ve horrendo con el degradé verde y esa línea amarilla"). **Final:** fondo **limpio** (sin velos, degradés ni bordes) y **completo**: desde `xl` el hero tiene proporción 16:9 con la imagen de fondo (no recorta) y el título/buscador encima, siguiendo la captura de referencia del usuario; debajo de `xl` la imagen entera arriba y el contenido debajo (no entra encima sin taparla).
- Optimización: `image-set` WebP 1600 / 2560 + JPG 1600 (`public/img/navidad/`). 12,7 MB → 196–412 KB.
- Buscador navideño (versión final, pedido 2026-12-05): marco del usuario detrás del formulario, blanco en modo diurno y negro en modo nocturno (pino nevado, esferas y cascanueces), adornos más chicos en el celular.
- Guirnalda (`ChristmasGarland`, versión final): imagen del usuario (pino nevado, lucecitas, esferas, cinta roja y moño) separando el hero de "Propiedades destacadas".
- Header (versión final, pedido 2026-12-05): fijo arriba a todo el ancho con la imagen del usuario (rojo, franja dorada, rama de pino al centro, nieve); logo común horizontal completamente blanco sobre el pino, lleva al inicio; flecha para volver atrás a la izquierda; funciones a los costados; tuerca con opciones; "Publicar propiedad" en dorado. Footer gris oscuro → negro. El resto de las páginas no se rediseña. Paleta: rojo Infocasa, bordó `#7a0618`, dorado `#f5c542`, gris oscuro `#1f1f1f`, negro `#0a0a0a`, blanco nieve (pedido 2026-12-05: sin verde oscuro ni azul oscuro de fondo; el pino de las decoraciones sigue verde).
- **Gorrito en fotos de perfil** (pedido 2026-12-05): `SantaHat` en todos los avatares visibles en dashboard, home, marketplace y ficha (header `UserMenu`, `PropertyCard`, `PropertyContactForm`, `AdminUsersTab`, `ProfileAvatarCard`). También sobre el círculo con la inicial cuando no hay foto.
- **Nieve muy leve en todas las páginas** (pedido 2026-12-05: "un muuuy leve efecto"): `Snowfall` en `Layout`, pocos copos chicos, lentos y semitransparentes; no capta clics; oculta con `prefers-reduced-motion`.
- Logo navideño y campanitas en los botones: probados y descartados por el usuario (2026-12-05).
- Nieve más realista y que no moleste (pedido 2026-12-05): canvas con profundidad, vaivén y viento suave, pocos copos. Se apaga desde la tuerca del header ("Nieve"), se recuerda.
- **Fondos que rotan** (pedido 2026-12-05): tres versiones de la imagen de campaña (día, tarde, noche); arranca según la hora, cambia cada 5 minutos con fundido suave; "Cambiar fondo" en la tuerca.
- **Música de fondo** (pedido 2026-12-05): caja de música con villancicos de dominio público ("Jingle Bells", J. L. Pierpont 1857; "We Wish You a Merry Christmas", tradicional), arreglo y síntesis propios de Infocasa. En loop, volumen bajo; arranca con el primer clic o tecla (los navegadores no permiten audio automático). Se silencia con el botón flotante sin marco (nota musical, abajo a la izquierda) o desde la tuerca; se recuerda. Sigue sonando al cambiar de página.
- **Apagado:** un único flag `CHRISTMAS_THEME.enabled` en `src/lib/seasonalTheme.js`; además se apaga solo después de `until` (2027-01-07). Apagado, todo vuelve exactamente al diseño anterior.
- Accesibilidad: la imagen tiene texto alternativo con la frase de la campaña; guirnalda, franja y nieve son `aria-hidden` y se detienen con `prefers-reduced-motion`.

## Criterios de aceptación
- [x] Con el flag activo y dentro de la fecha, el hero del Home muestra la imagen limpia y completa y el buscador funciona igual (incluido el gate de ubicación).
- [x] Header rojo→bordó con franja dorada y nieve, y footer gris oscuro/negro en todas las páginas con `Layout`.
- [x] Buscador navideño y guirnalda bajo el hero.
- [x] `enabled: false` o fecha > `until` → diseño anterior sin cambios.
- [x] Avatares con gorrito en header, tarjetas, ficha, usuarios admin y perfil; sin gorrito con el tema apagado.
- [x] Tests: `helpers/seasonalTheme`, `components/ChristmasTheme`, `components/SantaHat`.
- [x] Header con la imagen navideña, logo blanco al centro → inicio, flecha atrás, tuerca (modo nocturno + nieve); tests `components/LayoutChristmas`, `helpers/christmasPrefs`.
- [x] Nieve en canvas con profundidad y botón para desactivarla (se recuerda).
- [x] Fondos día/tarde/noche cada 5 min + "Cambiar fondo"; música en loop con botón flotante para silenciar (tests `helpers/heroScenes`, `helpers/christmasMusic`).
- [x] Marco del buscador claro/oscuro según el modo y guirnalda del usuario; bien en celular.
- [x] Papá Noel grande con la llave al lado del buscador, pies en el límite con "Propiedades destacadas" (izquierda del buscador en PC, debajo del buscador en el celular).
