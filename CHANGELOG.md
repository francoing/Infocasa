# CHANGELOG técnico — Frontend InfoCasa

> Registro **interno** de cambios por versión del sistema. Front y back comparten el mismo número
> (ver `CLAUDE.md` → "Regla de oro: versionado"). Las notas públicas para usuarios viven en
> `src/data/versions.js` (página `/versiones`) y **no** llevan detalles técnicos.
> El back tiene su propio `CHANGELOG.md` con la misma numeración.

## 1.11 — 2026-12-05 · Modo nocturno
- Modo nocturno para todo el sitio, independiente del tema navideño. `src/lib/colorScheme.js` (helpers puros: `getInitialScheme`, `readSavedScheme`, `saveScheme`, `applyScheme`; clave localStorage `infocasa_color_scheme`), hook `useColorScheme` (estado + `toggle`; sin elección guardada sigue `prefers-color-scheme` en vivo) y botón `common/components/ColorSchemeToggle` (luna/sol, `aria-pressed`) en el header (`Layout`, desktop y mobile).
- `index.html`: script inline que pone la clase `dark` en `<html>` antes de pintar (sin parpadeo).
- Estilos: capa global `html.dark` al final de `index.css` sobre las utilidades de color más usadas (`bg-white`, `bg-slate-*`, `text-slate-*`, `border-slate-*`, tintes `blue-50/100`, hovers, inputs/select/textarea y placeholders). Incluye la sección de Noticias del home (`.noticias-section`, `.noticia-card`, modal) y el fondo de Login/Registro/contraseñas (`.hero-gradient`), que tenían colores fijos. Fotos y mapas sin cambios. Tailwind sin `darkMode` (no hizo falta tocar cada componente).
- Tests `helpers/colorScheme`, `components/ColorSchemeToggle`.
- Modo nocturno en negro y grises neutros (`--ic-*` sin tinte azul).
- **Ajustes del tema navideño (pedido 2026-12-05):** fuera el verde oscuro y el azul noche; footer gris oscuro → negro y fondo liso del hero `< xl` gris oscuro (variables `--xmas-dark` `#1f1f1f` / `--xmas-black` `#0a0a0a`; se quitan `--xmas-night*` y `--xmas-elf*`; el pino de las decoraciones sigue verde). Nieve más visible en modo diurno (luego reemplazada por la nieve en canvas, ver abajo).
- **Logo navideño** (PNG del usuario recortado y sin fondo, 404×160, `public/img/navidad/logo-navidad.webp` 35 KB + `.png`): `Logo` lo muestra con el tema activo en todo el sitio (header desktop/mobile, modal de bienvenida); prop nueva `xmasClassName` porque el archivo no tiene márgenes. Apagado el tema vuelve el imagotipo de siempre.
- **Campanitas en los botones:** `src/lib/christmasSounds.js` (Web Audio sintetizado, sin archivos; ganancia 0,05, ~0,6 s; el `AudioContext` se crea en el primer clic, nunca suena antes de que la persona interactúe; ignora deshabilitados y `data-no-sound`), hook `useChristmasButtonSounds` (un listener delegado de clic en `Layout`, solo con el tema activo) y botón para silenciar (hoy en `ChristmasControls`).
- **Nieve más realista y desactivable (pedido 2026-12-05):** `Snowfall` pasa a un único `<canvas>` (hasta 55 copos según el ancho; profundidad: los lejanos más chicos, lentos y tenues, los cercanos más grandes; vaivén senoidal, viento suave; sprite con borde difuso y sombra gris solo en modo diurno; DPR ≤ 2; sin animación con `prefers-reduced-motion`). Reemplaza los copos CSS (`.xmas-flake`, eliminado). Preferencias en `src/lib/christmasPrefs.js` (`readPref`/`writePref`/`subscribePrefs`, claves `infocasa_xmas_snow` e `infocasa_xmas_sound`) + hook `useChristmasPrefs` (`useSyncExternalStore`, compartido entre header, menú y efectos). `common/components/ChristmasControls` (botones nieve + campanitas; variante `header` con íconos y `menu` con texto en el menú mobile) reemplaza a `ChristmasSoundToggle`. `common/components/ChristmasEffects` (montado por `Layout`) monta las campanitas y la nieve si está activada.
- **Header nuevo (pedido 2026-12-05)**: el header sale de `Layout` a `common/components/SiteHeader` (con `MobileMenu`). Fijo arriba a todo el ancho (ya no flota). Grilla de 3 columnas: izquierda flecha "Volver a la página anterior" (`navigate(-1)`, o inicio sin historial; oculta en `/`) + hamburguesa (< 2xl) + Marketplace/Explorar mapa/Guía (xl+); centro el logo **común horizontal** (`Logo` prop nueva `tight` → `imagotipo-horizontal-recortado` png/webp sin márgenes; en Navidad completamente blanco con sombra) que lleva al inicio; derecha Sobre nosotros/Noticias/Contacto (2xl+), tuerca y campana/usuario o Iniciar sesión/Publicar. Con el tema navideño el fondo es la imagen del usuario (`.xmas-header-bg`: `header-navidad-94/188.webp`, extendida en espejo hasta ~2560 px, pino detrás del logo, la nieve cuelga sobre el contenido sin captar clics).
- **Tuerca de opciones** `common/components/SettingsMenu` (junto a la campana para dueños/inmobiliarias; también para visitantes e interesados): interruptores "Modo nocturno" y, con el tema, "Nieve". Reemplaza `ColorSchemeToggle` y `ChristmasControls` (eliminados).
- **Se quitan las campanitas** (`christmasSounds`, `useChristmasButtonSounds`, eliminados) y el logo navideño (`logo-navidad.*`, `ChristmasHeaderTrim`/`ChristmasHeaderBranch`, eliminados). `christmasPrefs`/`useChristmasPrefs` quedan solo con la nieve.
- Fix: `MobileMenu` usaba `xmas` sin definirla (rompía el marketplace con el tema activo). Test nuevo `components/LayoutChristmas` (renderiza `Layout` completo), `helpers/christmasSounds`.

## 1.10 — 2026-12-05 · Tema navideño + imagen de campaña en el Home
- **Flag único** `src/lib/seasonalTheme.js` → `CHRISTMAS_THEME = { enabled, until }` + helper puro `isChristmasThemeActive(now, config)`. Apagar: `enabled: false`; además se apaga solo después de `until` (2027-01-07). Sin cambios de API.
- Home: con el tema activo `HomeHero` muestra `home/components/ChristmasHero`. La imagen de campaña "La llave de la Navidad" va **limpia** (sin velos, degradés ni bordes) y **completa**: desde `xl` es el fondo del hero con su proporción real 16:9 (`aspect-ratio` + `cover` → no recorta) y título + buscador van encima (texto con sombra para leerse); debajo de `xl` la imagen se muestra entera arriba (bloque 16:9) y el contenido debajo sobre azul noche liso. `image-set` WebP 1600/2560 + JPG 1600. Original PNG 3840×2160 de 12,7 MB → 196–412 KB. El gate de ubicación se comparte entre las dos variantes. Sin tema, el hero queda igual que antes.
- **Buscador navideño** (`.xmas-search`): borde dorado, fondo marfil, nieve sobre el borde superior y ramitas de pino con bayas y esfera en las esquinas (`CornerSprig`).
- **Guirnalda** `home/components/ChristmasGarland` (SVG generado una vez: pino tupido con nieve arriba, lucecitas y esferas rojas/doradas metidas en el pino, muérdago, cinta roja en ondas y moño dorado central) entre el hero y "Propiedades destacadas" (`.xmas-garland`, se monta 60 px sobre el borde del hero).
- **Header navideño** (`Layout`): rojo → bordó con copos quietos, logo en blanco (`Logo` prop nueva `white`), links y textos blancos (clase `xmas-on-red` en `UserMenu`/`NotificationBell`), "Publicar propiedad" dorado, en desktop flota con margen y esquinas redondeadas, rama de pino grande con esferas y lucecitas detrás del logo (`ChristmasHeaderBranch`) y `common/components/ChristmasHeaderTrim` (nieve acumulada, más alta en las puntas, sobre franja dorada) en lugar de la franja roja. Reemplaza la guirnalda de luces (`ChristmasLights`, eliminada). Footer verde elfo oscuro (`.theme-navidad .xmas-footer`). Paleta `--xmas-*` al final de `index.css`.
- **Gorrito navideño en las fotos de perfil:** `common/components/SantaHat` envuelve el avatar (foto o inicial) y le suma un gorro SVG (`aria-hidden`, escala con el avatar, CSS `.santa-hat*`) solo con el tema activo; apagado devuelve el avatar tal cual. Aplicado en `UserMenu` (header en todas las páginas: home, marketplace, ficha, dashboard; botón y desplegable), `PropertyCard` (foto de quien publica en home y marketplace), `PropertyContactForm` (ficha de propiedad), `AdminUsersTab` (dashboard admin) y `ProfileAvatarCard` (perfil).
- **Nieve muy leve en todas las páginas:** `common/components/Snowfall` (22 copos de 3–5 px con contorno gris suave para verse sobre blanco, opacidad 0,35–0,65, caída de 18–32 s, posiciones fijas) en una capa `position: fixed`, `pointer-events: none`, z-40 (debajo del header y los modales). La monta `Layout` solo con el tema activo; oculta con `prefers-reduced-motion`.
- Imágenes en `public/img/navidad/`. Tests `helpers/seasonalTheme`, `components/ChristmasTheme` (header, hero, guirnalda, nieve), `components/SantaHat`. Spec `home/christmas_theme`.

## 1.9 — 2026-12-03 · Vendedores de la inmobiliaria y consultas por WhatsApp en ciclo
- Pestaña **Vendedores** del panel (`dashboard/components/SellersTab`, solo cuentas con `user.agency`, no admin; link directo `/dashboard?tab=vendedores`): "Añadir vendedor" (nombre + código de área sin 0 + número sin 15; se normaliza y valida 10 dígitos en el front y en el back), lista con consultas asignadas, "Recibe la próxima consulta", pausar/reactivar, editar y eliminar. `api/sellers.js` (back `me/sellers`) + hook `useSellers` + helpers `sellers.helpers`.
- "Enviar consulta" (`usePropertyDetail`): abre una pestaña en blanco dentro del click (`openPendingWindow`, para que no la bloquee el navegador) y, con la respuesta de `POST /leads`, la lleva a `contact.whatsapp_url` (WhatsApp del vendedor asignado o, sin vendedores, el celular del publicador) con `redirectToWhatsApp`; si no hay pestaña navega en la misma, si no hay link la cierra. `PropertyContactForm` muestra "Abrir WhatsApp" como respaldo. 401 → "Iniciá sesión para enviar la consulta."
- Consultas Recibidas (`LeadsTab`): muestra "Vendedor asignado" (`mapLead` suma `seller`).
- Tests `components/SellersTab`, `hooks/sellersHelpers`. Spec `dashboard/sellers`.

## 1.8 — 2026-12-03 · Precios de planes e InfoMonedas
- Nuevos precios (los manda el back, spec back `monetization/prices_2026_12`): planes Emprendedor Gold 12.000, Platinum 24.000, Profesional 40.000, Plus 80.000, Premium 160.000; paquetes de InfoMonedas 20/50/100 → 12.000/24.000/40.000 (los paquetes ya se leían de `GET /infocoins/packages`).
- Landings `PublicarGratisPage` y `PlanFundadorPage`: el precio de cada plan sale de `GET /plans` (hook nuevo `usePlanPrices`, por id; Plan Fundador pide `?target_role=agent`, parámetro nuevo del back para invitados) con fallback a los valores fijos mientras carga o si falla. Layout sin cambios.
- Texto " /mes" → "por 30 días" en esas landings (alineado con el pago único de `3f1c2d4`). "Duración: 6 meses" del Plan Fundador sin cambios.
- Test `components/LandingPlanPrices` (precio de la API, fallback, `mergePlanPrices`). Bug-card `auth/landing_plan_prices`.

## 1.7 — 2026-12-02 · Métricas del panel admin (tráfico, propiedades, inmobiliarias y reportes) + filtros
- Registro propio de visitas (back `POST /track`, spec back `analytics/admin_metrics`): `router/SiteTracker` + hook `useSiteTracking` (una vista por cambio de página pública; sin admins ni páginas privadas; ids aleatorios de visitante/sesión; referrer + UTM de la primera página de la sesión). `useContactTracking`: clic de WhatsApp desde una ficha (`WhatsAppButton`) y del teléfono del anunciante, que pasa a ser link `tel:` en `PropertyContactForm`. Helpers `siteTracking.helpers`. Convive con GTM.
- Pestaña admin **Métricas** (`dashboard/components/metrics/`): `AdminMetricsTab`, `DateRangeFilter`, `TrafficSection`, `PropertyMetricsSection`, `PropertyRankingTable`, `PropertyFilterFields`, `DailyChart` (SVG con tooltip), `HourHeatmap` (día × hora), `BarList`, `StatTile`. `api/analytics.js` + hook `useAdminMetrics` + helpers `adminMetrics.helpers`.
- Secciones **Inmobiliarias** (`PublishersSection`: plan, propiedades, vistas, contactos, conversión, destacadas e InfoMonedas por publicador, con filtros) y **Reportes** (`ReportsSection`: diario/semanal/mensual vs. período anterior, top propiedades e inmobiliarias, filtros). Descargas CSV con `CsvButton` → `useCsvExport` → `api.download` (nuevo método del cliente HTTP, devuelve `{ blob, filename }`). Hooks `usePublisherRanking`, `useMetricsReport`, `useCsvExport`.
- **Moderación de propiedades** con filtros (texto, operación, tipo, zona, provincia, ciudad, inmobiliaria, publicador, estado) y paginado del backend (`useAdminPropertiesList`); ya no recibe `adminProperties` del dashboard. Muestra la moneda real y el estado en español.
- Tests `helpers/siteTracking`, `helpers/adminMetrics`, `hooks/useSiteTracking`, `components/AdminMetrics`. Spec `admin/metrics`.

## 1.6 — 2026-11-30 · Progreso de la importación en tiempo real + publicar borradores en lote
- Fix barra de la importación CSV (el back ahora guarda el progreso fila por fila): `usePropertyImport` hace polling también con la pestaña oculta (`refetchIntervalInBackground`) e invalida `me_properties` a medida que avanza `processed_rows`. `CsvImportResult`: antes de la primera fila, barra indeterminada animada con "Preparando y descargando fotos…"; después, barra con `role="progressbar"` + `aria-valuenow`.
- Publicar borradores (back `POST properties/bulk-publish`): hook `usePublishDrafts` (invalida `me_properties`, `properties`, `publication_quota`) + helpers `publishDrafts.helpers`. `PublishDraftsDialog` (confirmación + resultado con motivos de las omitidas). En "Mis propiedades" (`PropertiesTab`/`PropertyRow`): botón "Publicar" en cada borrador, casillas y barra "Publicar seleccionadas (N)" / "Seleccionar los N borradores". `CsvImportResult` → `ImportPublishPrompt`: al terminar una importación que creó borradores pregunta "¿Querés publicar todas las propiedades importadas ahora?" con "Publicar todas (N)" (bulk-publish con `created_property_ids`, resultado con motivos) o "Dejarlas en borrador" (nota: se publican desde Mis propiedades); cerrar el modal sin elegir las deja en borrador; con 0 creadas no pregunta.
- Verificado: editar y guardar una propiedad importada (ubicación a nivel ciudad, barrio null) mantiene su `location_id` → test `hooks/usePropertyFormImportedLocation` (no era bug).
- Tests: `components/PublishDrafts` (incluye las dos opciones de la pregunta, cerrar sin elegir y 0 creadas), `hooks/publishDraftsHelpers`, `hooks/usePropertyFormImportedLocation`, `components/CsvImportModal` (estados de progreso). Specs `dashboard/bulk_publish` y `dashboard/csv_import`.

## 1.5 — 2026-11-28 · Importación CSV de propiedades (+ versionado, 2026-11-30)
- `dashboard/PublishPropertyMenu` ("Crear publicación" / "Importar desde CSV"), `CsvImportModal` + `CsvImportGuide` + `CsvImportResult`, contenido en `dashboard/csvImportGuide.js`. `UserMenu` → `/dashboard?import=csv`.
- `api/propertyImports.js` + hook `usePropertyImport` (subida multipart, polling cada 3 s mientras `queued|processing`; al terminar invalida `me_properties` y `publication_quota`). Helpers `propertyImport.helpers`.
- Tests `components/PublishPropertyMenu`, `components/CsvImportModal`, `hooks/propertyImportHelpers`. Spec `dashboard/csv_import`.
- Versionado (2026-11-30, interno, sin nota pública):
  - Sistema de versiones: regla de oro en `CLAUDE.md`, este `CHANGELOG.md`, `package.json` → `1.5.0`.
  - `src/data/versions.js`: historial retroactivo 1.0 → 1.5 armado con el git log. `/versiones` y el footer leen `CURRENT_VERSION`.
  - Test `components/VersionesPage`: la versión actual = `package.json` (mayor.menor), orden descendente, formato de cada entrada.
  - `PROJECT-MAP.md` y `CLAUDE.md` al día (componentes borrados, pendientes de deploy, versionado).
  - Merge de `feature/csv-property-import` en la rama de docs.

## 1.4 — 2026-11-25 · InfoCasa Guía (Etapa 1)
- `features/guide/` con `/guia`, `/guia/buscar`, `/guia/publicacion/:slug`, `/guia/:slug` y panel en el dashboard (`?tab=guia`), admin de moderación y taxonomía.
- `api/guide.js` + hooks `useGuideDirectory`, `useGuideAdvertiser`, `useGuideListings`, `useGuideInquiries`, `useGuideAdmin`, `useDocumentMeta`.
- `WhatsAppButton` con `phone`/`message`/`variant="inline"`; `ic_whatsapp` con `section: "guia"`.
- Ubicación en el mapa en el alta de publicaciones (filtro "Cerca mío"). Logo más grande en el pop-up de bienvenida. Spec `guide/directory`.

## 1.3 — 2026-11-24 · Vistas, tracking y textos
- `PropertyCard` muestra `views_count`.
- Tracking: solo GTM `GTM-5W5C5Z79` en `index.html`; `lib/tracking.js` empuja `ic_sign_up`, `ic_purchase`, `ic_subscribe`, `ic_lead`, `ic_whatsapp` al `dataLayer` (dedup `mp_<payment_id>`). Las preferencias de pago mandan `_fbp`/`_fbc`. Spec `tracking/conversions`.
- Copy: zona "NOA, especializado en Tucumán", mensajes de lanzamiento y email visible `soporte@infocasa.com.ar`.

## 1.2 — 2026-11-23 · Plano y pop-up de bienvenida
- `form/FloorPlanSection` (JPG/PNG/WEBP ≤ 10 MB, `floor_plan` / `remove_floor_plan` en el multipart). Mapper `floorPlanUrl`.
- `PropertyCard`: botones de plano y video → `common/PropertyMediaModal` (portal).
- `home/WelcomeModal` (una vez por navegador, solo sin sesión) con el Plan Fundador.

## 1.1 — 2026-11-20 · Destacados permanentes, archivado y pago único
- Selector "Visibilidad" (Común/Destacada + InfoMonedas) en el mismo `POST properties`; se borró `usePublications`. Botón Destacar (`FeaturePropertyModal`, `useFeatureProperty`), badges, estado Archivada, filtro "Archivado", `ArchivePolicyNote`.
- Planes como pago único: se quitó el toggle de renovación, `OneTimePaymentNote`, precios "por 30 días". Vuelta de MP separada por flujo (suscripción → `/profile`, InfoMonedas → `/payment/*`).
- Boundary de `src/api/*` (lint `no-restricted-imports` para `**/api/*`), compra de InfoMonedas en `useInfocoinPurchase`, InfoMonedas en react-query, `useSearchAlerts` a `src/hooks/`.
- Pausar/reanudar solo `published|paused`. Ícono de video y avatar en `PropertyCard`.
- Fix knip (`vite.config.js` sin `__dirname`), `allowedHosts` desde `VITE_DEV_ALLOWED_HOSTS`, limpieza de archivos sueltos.

## 1.0 — 2026-11-17 · Lanzamiento
- Base de InfoCasa: buscador con mapa, publicación con 30 fotos y hasta 3 videos (subida en partes), planes y Plan Fundador, InfoMonedas, Punto InfoCasa (QR), leads, favoritos, avisos de búsqueda, páginas legales, `/versiones`.
