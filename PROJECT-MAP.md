# PROJECT MAP — Frontend (Front-inmob / InfoCasa)

> ⏱ **Última sincronización: 2026-12-29** (versión **3.5**: ubicación confirmada al publicar, specs `property/location_pin`; `useDepartmentShapes`, `propertyLocation.helpers`). Anterior: 2026-12-28 (versión **3.2**: Home rediseñado con `HomeQuickAccess`, header rojo de marca con logo a la izquierda, sin `WelcomeModal` ni `HomeBenefits`, tema navideño apagado). Anterior: 2026-12-17 (versión **3.0**: header simple con menú lateral `SiteMenuDrawer` + `lib/siteMenu`, fotos con flechas `CardImageCarousel` + `lib/cardImages`, popup del mapa con fotos, `/explore` a pantalla completa, edición de propiedades desde admin, pop-up con video "¿Qué sos?" y landing `/interesados`). Anterior: 2026-12-10 (versión **2.4**: carrusel de logos de inmobiliarias en el Home, `AgencyLogosCarousel` + `useAgencyShowcase`). Anterior: 2026-12-10 (versión **2.3**: experiencia en celular — barra inferior `MobileTabBar` + `lib/mobileNav.js`, ficha con galería deslizable y barra de contacto `MobileContactBar`, home y panel compactos). Anterior: 2026-12-10 (versión **2.2**: modo nocturno con paleta semántica `src/styles/dark-mode.css`). Anterior: 2026-12-09 (versión **2.1**: tablero del anunciante, `OwnerStatsPanel` + botón "Detectar duplicadas" `DuplicatesModal`, hook `useOwnerDashboard`). Anterior: 2026-12-06 (versión **2.0**: agrupa 1.10 Navidad + 1.11 modo nocturno/header + 1.12 entrega externa). Anterior: 2026-12-05 (versión **1.11**: modo nocturno global con `useColorScheme` + tuerca de opciones `SettingsMenu`; header nuevo `SiteHeader`). Anterior: 2026-12-05 (versión **1.10**: tema navideño con flag único `lib/seasonalTheme` + imagen de campaña en el hero del Home). Anterior: 2026-12-03 (versión **1.9**: pestaña Vendedores de la inmobiliaria + consulta → WhatsApp del vendedor en ciclo). Anterior: 2026-12-03 (versión **1.8**: precios nuevos de planes e InfoMonedas; landings de planes leen el precio de la API con `usePlanPrices`). Anterior: 2026-12-02 (versión **1.7**: pestaña admin Métricas + registro propio de visitas + filtros en Moderación). Anterior: 2026-11-30 (versión **1.6**: barra de la importación en tiempo real + publicar borradores uno/seleccionados/todos los importados) — actualizar al terminar cualquier feature (Regla de oro #5).
> 🔢 **Versión del sistema: 3.5** (`package.json` `3.5.0`, `src/data/versions.js`, `CHANGELOG.md`; mismo número en el back). Ver "Versionado" abajo y `CLAUDE.md` → "Regla de oro: versionado".

> **Capa 4 (Estado real).** Fuente de verdad del ESTADO del frontend. El código manda sobre este mapa.
> Sincronizar tras cada feature (STEP 7 de `.ai/workflows/create-feature.workflow.md`).
> Para el QUÉ del negocio ver la capa compartida (`.ai/product/README.md` → backend); para el CÓMO técnico ver `.ai/context/`.

## Stack / Entorno
- **React 18** + **Vite 5** · SPA. Rutas: **React Router 6** (lazy + code splitting).
- Estado de **servidor**: **TanStack Query** (react-query). Estado de **cliente**: **Zustand**.
- Estilos: **Tailwind** (+ clsx / tailwind-merge). Animación: framer-motion. Iconos: lucide-react.
- Mapas: **Leaflet** + react-leaflet + markercluster.
- Tests: **Vitest** + Testing Library. Lint: **ESLint** (`--max-warnings 0`).
- Deploy: **Vercel**. Flujo de ramas: `feature/*` → PR a `QA` (deploy de QA) → PR `QA` → `production`. `production` nunca recibe commits directos.
- Variables de build (Vercel, a mano por entorno): `VITE_API_URL`, `VITE_GEOAPIFY_API_KEY`, `VITE_USE_MOCK` (solo dev). Local: `VITE_DEV_ALLOWED_HOSTS` (túneles) en `.env.local`.

## Estructura (`src/`)
```
src/
├── api/api.js            ← ÚNICO cliente HTTP (+ `download` → `{ blob, filename }` para CSV). Proxy mock/real (VITE_USE_MOCK), base /api/v1, Bearer de useAuthStore
├── api/{infocoins,searchAlerts,guide,propertyImports,analytics}.js ← módulos de endpoints (envuelven api.js, sin fetch propio). Solo se importan desde hooks/ (lint)
├── features/{home,search,explore,property,auth,dashboard,profile,share,legal,infocoins,searchAlerts,guide}/{pages,components}   ← admin vive dentro de dashboard (no hay feature `admin`); `legal` = páginas de contenido estático (Términos/Privacidad)
├── store/                ← Zustand: useAuthStore · useToastStore
├── hooks/                ← capa de datos (react-query): useColorScheme (modo nocturno, sin red), useChristmasPrefs (nieve/música on/off, sin red), useHeroScene (fondo del hero navideño: día/tarde/noche, rota cada 5 min), useProperties, useMapProperties, usePropertyDetail, usePlans, usePlanPrices (precios de las landings de planes),
│                            useDashboardData (queries/mutations), useAuth, useAgencies, usePropertyFormRefs,
│                            usePropertyForm, useMercadoPagoReturn, useFavorites, usePublicationQuota, useWallet, useFeatureProperty, 
│                            usePackages, useAssignInfocoins, useInfocoinPurchase (checkout + vuelta de MP), useSearchAlerts,
│                            useHomeSearch, useDraftResultCount, useGeoapifyPlaces, useUserProvince, useToast,
│                            useRegisterQrScan, useContactForm,
│                            useNotifications, usePropertyStatus, useQrStats,
│                            usePropertyImport (importación CSV: subida + polling del estado), usePublishDrafts (publicar borradores en lote),
│                            useSiteTracking (visitas + clics de contacto propios, `useContactTracking`), useAdminMetrics (métricas admin + moderación filtrada), useOwnerDashboard (estadísticas simples + duplicadas del anunciante, 2.1),
│                            useSellers (vendedores de la inmobiliaria: listar/añadir/editar/pausar/eliminar),
│                            Guía: useGuideDirectory, useGuideAdvertiser, useGuideListings, useGuideInquiries, useGuideAdmin, useDocumentMeta
│                            (+ helpers puros: property.mappers, properties.query, usePropertyDetail.helpers, 
│                            dashboardData.helpers, infocoinPurchase.helpers, siteTracking.helpers, adminMetrics.helpers, guide.mappers, guide.payloads, guide.query, propertyImport.helpers, publishDrafts.helpers, sellers.helpers, ownerStats.helpers)
├── common/components/    ← Layout, PropertyCard, PlanStatusCard, ToastContainer, Pagination,
│                            WhatsAppButton, Loader, Logo, FooterLogo, EmailVerificationBanner, UserMenu, 
│                            PasswordInput, OneTimePaymentNote, ArchivePolicyNote,
│                            NotificationBell, PropertyMediaModal, SiteHeader (header del sitio, 2.6: tres rayitas + flecha atrás + logo → inicio a la izquierda (3.2), a la derecha solo tuerca, sesión y Publicar propiedad) + SiteMenuDrawer (menú lateral con toda la navegación, secciones en `lib/siteMenu.js`), CardImageCarousel (fotos con flechas en las tarjetas, `lib/cardImages.js`) + SettingsMenu (tuerca: modo nocturno y nieve), SantaHat + Snowfall + ChristmasEffects + MusicToggle (tema navideño: nieve, música de fondo y su botón flotante), MobileTabBar (barra de navegación inferior fija en celular, pestañas según rol; se oculta en ficha, guía de carga y login)
├── router/               ← AppRouter (rutas) + ProtectedRoute (auth + allowedRoles)
├── lib/                  ← utils.js (clsx/tailwind-merge) · queryClient.js (singleton react-query) · pagination.js (helpers puros de paginado) · tracking.js (eventos ic_* al dataLayer de GTM) · seasonalTheme.js (flag del tema navideño `CHRISTMAS_THEME` + `isChristmasThemeActive`) · colorScheme.js (modo nocturno: esquema guardado/sistema + `applyScheme`) · christmasPrefs.js (preferencias nieve/música) · christmasMusic.js (audio único de la música navideña, arranca con el primer gesto) · heroScenes.js (fondos del hero navideño + rotación) · mobileNav.js (pestañas de la barra inferior por rol + `isTabBarHidden`)
├── data/provincias.json  ← datos estáticos de provincias
├── data/versions.js      ← historial PÚBLICO de versiones (`VERSIONS`, `CURRENT_VERSION`, `formatVersionDate`) → `/versiones` + footer
├── mock/                 ← mockApi + handlers/searchProperties + data (switch por VITE_USE_MOCK)
└── test/                 ← Vitest (components, hooks, store, setup)
```

## Rutas (`src/router/AppRouter.jsx`)
| Ruta | Página | Acceso |
| :--- | :--- | :--- |
| `/` | HomePage | pública |
| `/search` | SearchPage | pública |
| `/property/:id` | PropertyDetailPage | pública |
| `/explore` (+ `/explore/:operation` compat) | ExplorePage (mapa, filter-driven) | pública |
| `/share/:propertyId?` | SharePage | pública |
| `/login` `/register` `/forgot-password` `/reset-password` | Auth pages | pública |
| `/terminos-y-condiciones` | TermsPage (contenido legal estático) | pública |
| `/politica-de-privacidad` | PrivacyPage (contenido legal estático) | pública |
| `/sobre-nosotros` | SobreNosotrosPage (contenido institucional estático) | pública |
| `/noticias` | NoticiasPage (noticias del NOA inmobiliario, estático) | pública |
| `/contacto` | ContactoPage (formulario de contacto) | pública |
| `/versiones` | VersionesPage (historial de versiones, estático en `data/versions.js`; la 1ª es la actual y se muestra en el footer) | pública |
| `/email-verified` | EmailVerifiedPage (aterrizaje del backend, lee `?status`) | pública |
| `/publicar-gratis` | PublicarGratisPage | pública (precios de planes de dueño vía `usePlanPrices`) |
| `/interesados` | InteresadosPage (landing para quienes buscan; destino de "Busco propiedad" en los accesos del Home) | pública |
| `/plan-fundador` | PlanFundadorPage | pública (precios de planes de inmobiliaria vía `usePlanPrices`, `GET /plans?target_role=agent`) |
| `/welcome` | WelcomePage (bienvenida post-registro) | auth |
| `/infocoins/comprar` | PurchaseInfocoinsPage (compra de paquetes de infoMonedas) | auth |
| `/payment/success` | PaymentResultPage (vuelta de MP con pago aprobado, lee `?status`) | auth |
| `/payment/failure` | PaymentResultPage (vuelta de MP con pago fallido) | auth |
| `/payment/pending` | PaymentResultPage (vuelta de MP con pago pendiente) | auth |
| `/profile` | ProfilePage | `auth` (cualquier rol) |
| `/dashboard` | DashboardPage | owner / agent / admin / buyer |
| `/dashboard/properties/create` | CreatePropertyPage | owner / agent / admin |
| `/dashboard/properties/edit/:id` | EditPropertyPage | owner / agent / admin |
| `/dashboard/search-alerts/create` | CreateSearchAlertPage | buyer |
| `/guia` | GuideHomePage (InfoCasa Guía: buscador + categorías y rubros) | pública |
| `/guia/buscar` | GuideSearchPage (resultados, filtros por query params) | pública |
| `/guia/publicacion/:slug` | GuideListingPage (ficha + contacto + consulta/presupuesto) | pública |
| `/guia/:slug` | GuideAdvertiserPage (perfil público del anunciante) | pública |
| `/dashboard/guia/publicaciones/nueva` | GuideListingFormPage (alta con vista previa) | owner / agent / admin / buyer |
| `/dashboard/guia/publicaciones/:id/editar` | GuideListingFormPage (edición) | owner / agent / admin / buyer |
| `/admin` | → redirige a `/dashboard` | — |
| `*` | HomePage (fallback) | — |

`ProtectedRoute` valida `isAuthenticated` + `allowedRoles.includes(user.role)`.

## Estado (Zustand `store/`)
- **`useAuthStore`** — `token`, `user`, `isAuthenticated`, `loading`. Fuente del Bearer para `api.js` y de `role` para `ProtectedRoute`. Acción `resendVerification`.
- **`useToastStore`** — cola de toasts.

> Listado y mapa leen los filtros aplicados desde la URL. Inicio genera enlaces con el mismo formato. El punto de enfoque se conserva entre vistas y queda fuera de las consultas al servidor.

## Capa de datos (`hooks/`, react-query)
Un hook por área de datos; **todas** las llamadas a la API pasan por acá (nunca desde componentes). Query keys: `["properties"]`, `["property", id]`, `["me_properties", ...]`, `["me_favorites"]`, `["leads", ...]`, `["sent_leads", ...]`, `["admin_properties"]` (+ `["admin_properties", "list", params]` de Moderación), `["admin_metrics", …]`, `["admin_users"]`, `["admin_leads"]`, `["plans", role]`, `["userPlan", id]`, `["auth_me"]`.

## Contrato con backend (`/api/v1`)
Fuente de verdad: `Backend-Inmobiliaria/.ai/contracts/api-contract.md`. **Coherencia verificable:** `npm run api:surface -- --contract <ruta al api-contract.md>` lista la superficie real del front (endpoints en `hooks/`+`store/`) y la diffea contra el contrato (drift en ambas direcciones; matching por endpoint, no por query params). Endpoints que el front consume hoy:
- **Auth/perfil:** `auth/me`, `me/properties`, `me/favorites`, `me/profile`, `me/password`, `me/avatar`, `auth/email/verification-notification` (+ login/register/logout/forgot/reset vía `useAuthStore`).
- **Catálogos:** `locations`, `property-types`, `zones`, `property-features`, `agencies` (GET/POST/PUT), `agencies/showcase` (logos del carrusel del Home, `useAgencyShowcase`, spec `home/agency_logos`, 2.4).
- **Properties:** `properties`, `properties/{id}`, `properties/search` (listado paginado), `properties/map` (mapa, sin paginar, `coordinates.{lat,lng,exact}`), `properties` (POST/PUT/PATCH/DELETE; multipart con `floor_plan` opcional y `remove_floor_plan` al editar → `floor_plan_url`), `/{id}/view`, `/{id}/favorite`, `/{id}/images` (+ `order`, DELETE), `/{id}/videos` (por partes, DELETE), `/{id}/toggle-status` (pausar/reactivar, `usePropertyStatus`), `/{id}/qr-scan` (público, `useRegisterQrScan`), `/{id}/qr-stats` (`useQrStats`).
- **Búsqueda inteligente y áreas (v1.12, entrega externa):** `search/interpret` (POST, texto → filtros, `useTextSearch`; dictado `usePropertyDictation`), `search/areas` (POST), `search/areas/neighborhoods` y `search/areas/localities` (POST, pintar barrios/localidades), `search/areas/{token}` (GET), `search/territories/{file}` (GeoJSON). Hooks `useSearchArea`, `useNoaCatalog`. `area_token` viaja en `properties/search` y `properties/map`.
- **Vista de búsqueda:** el listado usa el total y última página de la API. El mapa distingue el total de coincidencias de las que se pueden ubicar. Cambiar de vista mantiene los filtros y vuelve a la primera página del listado.
- **Visibilidad y privacidad:** la ficha y la edición consultan el mismo detalle. La edición vuelve a pedirlo con la sesión vigente. La ficha presenta «Aviso no disponible» ante un 404 y solo muestra el punto exacto permitido o el centro público. La ficha, la búsqueda y el mapa revalidan al volver a abrirse.
- **Leads:** `leads`, `leads/sent`, `leads` (POST → `contact.whatsapp_url` / `contact.seller_name`: el form redirige al WhatsApp del vendedor asignado), `leads/{id}` (PATCH), `leads/{id}/reply`.
- **Tablero del anunciante** (vía `api/ownerDashboard.js`, spec `dashboard/owner_stats`, 2.1): `me/stats?days=7|30|90` (`useOwnerStats`), `me/properties/duplicates` (`useDuplicateProperties`); eliminar/pausar desde el detector usan `properties/{id}` (DELETE) y `/{id}/toggle-status`.
- **Vendedores** (vía `api/sellers.js`, spec `dashboard/sellers`): `me/sellers` (GET/POST), `me/sellers/{id}` (PATCH/DELETE). Hook `useSellers`.
- **Admin:** `admin/properties` (con filtros y paginado, `useAdminPropertiesList`), `admin/properties/{id}/verify`, **métricas** (vía `api/analytics.js`, spec `admin/metrics`): `admin/metrics/traffic`, `admin/metrics/properties`, `admin/metrics/properties/summary`, `admin/metrics/filters`, `admin/metrics/publishers`, `admin/reports/summary`, `admin/reports/export` (CSV vía `api.download`) (`useAdminMetrics`), `users`, `users/{id}/status`, `users/{id}` (DELETE).
- **Monetización:** `plans` (invitado: `?target_role=agent`), `subscriptions`, `subscriptions/mercadopago/preference`, `subscriptions/mercadopago/verify`, `me/publication-quota` (`POST publications` ya no existe).
- **InfoMonedas** (vía `api/infocoins.js`): `infocoins/wallet`, `infocoins/packages`, `infocoins/purchase/preference`, `infocoins/purchase/verify`, `properties/{id}/infocoins` (POST), `properties/{id}/featured` (POST, destacar). Hooks: `useWallet` (saldo + `featuredBalance`), `usePackages`, `useAssignInfocoins`, `useFeatureProperty`, `useInfocoinPurchase`.
- **Alertas de búsqueda** (vía `api/searchAlerts.js`): `search-alerts` (CRUD), `my-received-alerts`. Hook: `useSearchAlerts`.
- **Notificaciones:** `notifications`, `notifications/unread-count`, `notifications/{id}/read`, `notifications/read-all` (polling 30 s, `useNotifications`).
- **InfoCasa Guía** (vía `api/guide.js`, spec `guide/directory`): públicas `guide/categories`, `guide/listings` (búsqueda), `guide/listings/{slug}` (+ `/view`, `/inquiries`), `guide/advertisers/{slug}`; panel `guide/me/advertiser` (GET/POST/PUT, `/logo`), `guide/me/listings` (CRUD, `/toggle-status`, `/duplicate`, `/photos`, `/photos/order`, `/photos/{photo}`), `guide/me/inquiries` (+ `/{id}/read`); admin `guide/admin/{advertisers,listings,categories,trades}` (+ `/moderate`, `/status`). Hooks: `useGuideDirectory`, `useGuideAdvertiser`, `useGuideListings`, `useGuideInquiries`, `useGuideAdmin`.
- **Publicar borradores** (spec `dashboard/bulk_publish`): `properties/bulk-publish` (POST `{ ids }`, hook `usePublishDrafts`; usado por el botón "Publicar" de cada borrador, "Publicar seleccionadas" y la pregunta "¿Querés publicar todas las propiedades importadas ahora?" al terminar una importación (`ImportPublishPrompt`, con `created_property_ids`)).
- **Importación CSV** (vía `api/propertyImports.js`, spec `dashboard/csv_import`): `properties/import` (POST multipart), `properties/imports/{id}` (polling cada 3 s mientras `queued|processing`), `properties/import/template` (link directo de descarga, `API_BASE_URL`). Hook: `usePropertyImport` (`useUploadPropertyImport`, `usePropertyImportStatus`; al terminar invalida `me_properties` y `publication_quota`).
- **Métricas propias:** `track` (POST público, `useSiteTracking` montado en `router/SiteTracker`; vistas de página y clics de WhatsApp/teléfono; sin admins ni páginas privadas).
- **Contacto:** `contact` (POST público, `useContactForm`). ⚠️ `api:surface` lo marca como no documentado en el contrato del backend.

> `api:surface` solo escanea `hooks/` + `store/`: los endpoints que pasan por `src/api/{infocoins,searchAlerts,guide,propertyImports}.js` no aparecen en su listado; revisarlos a mano.
>
> **Límite de API (boundary):** las llamadas HTTP viven **solo en `src/api/`** (`api.js` + módulos de endpoints) y se consumen **solo desde `src/hooks/`**. ESLint bloquea en `features/**` + `common/**` cualquier import de `**/api/*` / `@/api/*` (`no-restricted-imports`) y `fetch(` / `new XMLHttpRequest()` (`no-restricted-syntax`).

## Servicios externos
- **Geoapify** (`VITE_GEOAPIFY_API_KEY`) — SOLO para **creación de propiedad** (`useGeoapifyPlaces` + `geocodeAddress` en `MapLocationSelector`: geocodifica direcciones arbitrarias) y el **gate de ubicación** (`useUserProvince`: reverse geocode del GPS). El **autocomplete de búsqueda NO usa Geoapify**: va por inventario (`useLocationSearch`).
- **Leaflet** — mapas / clustering (Home, Explore, PropertyMap, MapLocationSelector).
- **MercadoPago** — checkout vía `preference` del backend (CheckoutModal).
- **Google Tag Manager** `GTM-5W5C5Z79` (único tag en `index.html`): reparte los eventos `ic_*` del `dataLayer` a Google Ads, GA4, Meta Pixel y TikTok. **No** pegar gtag/fbq/ttq en el código. Spec `tracking/conversions`.
- **Vercel** — hosting/deploy.

## Tests (`src/test/`)

**Vitest + Testing Library sobre `happy-dom`** (entorno en `vite.config.js`). **Gate duro en CI** (`npm run test`). Hoy: `components/CheckoutModal`, `components/PlanStatusCard`, `components/SubscriptionStatusCard`, `components/PropertyRow`, `components/SearchFilters`, `components/Loader`, `components/LocationGateModal`, `components/WelcomeModal`, `components/Pagination`, `components/PropertyCard`, `hooks/usePlans`, `hooks/useUserProvince`, `hooks/useHomeSearch`, `hooks/propertiesQuery`, `hooks/propertyMappers`, `store/useAuthStore`, `helpers/crossNav`, `helpers/userProvince`, `helpers/locationSearch`, `helpers/pagination`, `helpers/videoUpload`, `helpers/floorPlan`, `helpers/infocoinPurchase`, `helpers/tracking`, `hooks/useInfocoins`, `hooks/guideMappers`, `hooks/guideQuery`, `hooks/useGuide`, `components/GuideComponents`, `components/PublishPropertyMenu`, `components/CsvImportModal`, `hooks/propertyImportHelpers`, `components/VersionesPage`, `components/PublishDrafts`, `hooks/publishDraftsHelpers`, `hooks/usePropertyFormImportedLocation`, `components/LandingPlanPrices`, `setup.js` (37 archivos, 302 tests al 2026-11-30, versión 1.6). **`setup.js`** quita `Element.prototype.animate` para que framer-motion use su animador JS en happy-dom (evita las unhandled rejections de `Animation.cancel` que hacían salir a vitest con código 1). **Regla:** funcionalidad importante nueva (botón con lógica, componente, hook, helper) suma test — ver `.ai/policies/architecture-policies.yaml` → `testing.reglas`. Cobertura a ampliar en hooks de datos críticos (ver deuda).


## Versionado (desde 1.5)
- **Regla de oro** en `CLAUDE.md`: cada cambio sube la versión menor (1.5 → 1.6); la mayor (2.0) solo si lo pide el usuario. Front y back comparten número.
- Se registra en 3 lugares: `src/data/versions.js` (notas **públicas**, sin detalles técnicos ni de seguridad), `CHANGELOG.md` (técnico, interno) y `package.json` (`X.Y.0`) + `config/app.php` `version` del back (env `APP_VERSION`).
- Historial público hoy: 1.0 (17/11 lanzamiento) · 1.1 (20/11 destacados permanentes, súper destacadas, archivado, pago único) · 1.2 (23/11 plano + pop-up) · 1.3 (24/11 vistas en tarjetas, soporte@) · 1.4 (25/11 InfoCasa Guía) · 1.5 (28/11 importación CSV) · 1.6 (30/11 progreso de la importación en tiempo real + publicar borradores desde la lista y en lote) · 1.7 (02/12 métricas) · 1.8 (03/12 precios) · 1.9 (03/12 vendedores) · 1.10 (05/12 tema navideño) · 1.11 (05/12 modo nocturno). La página de versiones no se anuncia como novedad en ninguna nota pública.
- Test `components/VersionesPage`: `package.json` = `CURRENT_VERSION`, orden descendente, formato de entradas.

## Pendientes de deploy (a hacer a mano)
- **Vercel**: sin variables nuevas; revisar que `VITE_API_URL` apunte al back correcto en cada entorno.
- **GTM** (`GTM-5W5C5Z79`): las etiquetas de Ads/GA4/Meta/TikTok se configuran **en el contenedor** escuchando los eventos `ic_*` (spec `tracking/conversions`); publicar el contenedor si todavía no se hizo.
- **Importación CSV y Guía** dependen del back desplegado con sus migraciones, el `ProductionSeeder` y el **worker de cola** corriendo (ver PROJECT-MAP del back → "Pendientes de deploy").
- Promoción: `docs/versionado-y-mapas` → `QA` → PR `QA` → `production`.

## Deuda técnica / drift conocido

### Ciclo 2026-12-29 (versión 3.5: ubicaciones)
- ✅ **Pin confirmado** en alta/edición (spec `property/location_pin`): `MapLocationSelector` es el campo Dirección, `propertyLocation.helpers` valida el pin contra `department-shapes.json` (`useDepartmentShapes`). La Guía usa el mismo selector sin confirmación.
- ✅ **Comparar con Google Maps** (spec `property/google_pin_check`): `GooglePinCheck` / `useGoogleLocationCheck`; insignia "Revisar ubicación" en el tablero.
- ✅ **Admin → Métricas → Servicios externos** (spec `admin/integrations`): `IntegrationsSection`, `useIntegrations`.
- ✅ **Búsqueda por texto/voz**: muestra `corrected_text` (vocabulario del NOA en el back, spec `properties/search_vocabulary`).

### Ciclo 2026-12-28 (versión 3.2: rediseño del Home)
- ✅ Home: `HomeHero` (foto + buscador en una fila) → `HomeQuickAccess` (Busco propiedad / Dueño directo / Inmobiliaria) → destacadas → logos → noticias → `HomeCTA`. Eliminados `WelcomeModal` y `HomeBenefits`. Tema navideño apagado (`CHRISTMAS_THEME.enabled=false`). Bug-card `home/rediseno_home/bug-rediseno-home`; test `components/HomeRedesign`.

### Ciclo 2026-12-17 (versión 3.0: navegación y fotos)
- ✅ Header minimalista + `SiteMenuDrawer`; fotos con flechas en `PropertyCard` y en el popup del mapa (back `image_urls`); `/explore` a pantalla completa (panel izquierdo ~1/4, sin footer); admin edita desde Moderación y la ficha; `WelcomeModal` con video y "¿Qué sos?"; landing `/interesados`; tarjetas compactas en celular. Detalle en `CHANGELOG.md`.

### Ciclo 2026-12-10 (versión 2.4: logos de inmobiliarias en el Home)
- ✅ `home/components/AgencyLogosCarousel` (entre destacadas y noticias): logos en gris, desplazamiento lento con pausa al pasar el mouse, quieto con "reducir movimiento" o con menos de 6. Spec `home/agency_logos`; back `agencies/showcase`.

### Ciclo 2026-12-09 (versión 2.1: tablero del anunciante)
- ✅ `dashboard/components/OwnerStatsPanel` ("Cómo les va a tus propiedades", 7/30/90 días): vistas, contactos (por canal) y favoritos con comparación en palabras, consejo si hay publicadas sin visitas, top 3 más vistas, vistas por día. Solo roles que publican.
- ✅ Botón "Detectar duplicadas" (`SellerHeaderActions`, junto a "Publicar propiedad") → `DuplicatesModal`: grupos con motivos, Ver/Editar/Pausar/Eliminar por propiedad, "No son duplicadas" (localStorage por usuario). Spec `dashboard/owner_stats`; back `analytics/owner_stats` y `properties/duplicate_detection`.

### Ciclo 2026-12-05 (versión 1.11: modo nocturno)
- ✅ **Modo nocturno** global: hook `useColorScheme` (guarda la elección en localStorage `infocasa_color_scheme`; sin elección sigue `prefers-color-scheme`) + interruptor en la tuerca del header (`SettingsMenu`); clase `dark` en `<html>` (script anti-parpadeo en `index.html`); paleta semántica por función en `src/styles/dark-mode.css` (tokens `--ic-*`: superficies, texto, bordes, marca, estados; inventario en `specs/ui/modo-nocturno/bug-paleta-modo-nocturno.md`; 2.2), con guardia `helpers/darkModePalette` que falla si una clase de color nueva no está traducida. Independiente del tema navideño. Tests `helpers/colorScheme`, `helpers/darkModePalette`, `components/LayoutChristmas`.
- ✅ **Celular** (2.3): barra inferior `MobileTabBar` (fija al borde, no flotante; el `Layout` reserva su alto y los flotantes usan `.above-tabbar`), hero con el buscador en la primera pantalla, destacadas/noticias/relacionadas como carrusel deslizable, ficha con galería a todo el ancho (`PropertyGalleryGrid` → `MobileGallery`), precio arriba y barra fija `property/components/detail/MobileContactBar` (Llamar si hay teléfono + Consultar → `#contactar`), panel con métricas en 2 columnas y pestañas deslizables. Bug-card `specs/ui/celular/bug-experiencia-celular.md`. Test `components/MobileNavigation`.

### Ciclo 2026-12-05 (versión 1.10: tema navideño)
- ✅ **Tema navideño** con un único flag: `src/lib/seasonalTheme.js` (`CHRISTMAS_THEME.enabled`; se apaga solo después de `until` = 2027-01-07). Activo → `HomeHero` usa `home/components/ChristmasHero` (imagen de campaña limpia y completa: fondo 16:9 desde `xl`, bloque arriba en pantallas chicas; buscador navideño `.xmas-search`) + `home/components/ChristmasGarland` (muérdago, moño, esferas) antes de "Propiedades destacadas"; `Layout` suma clase `theme-navidad`, `SiteHeader` con la imagen navideña (rojo, franja dorada, pino al centro detrás del logo blanco, nieve), footer gris oscuro → negro. `Snowfall` (nieve en canvas, se apaga desde la tuerca). `SantaHat` pone gorrito a las fotos de perfil (`UserMenu`, `PropertyCard`, `PropertyContactForm`, `AdminUsersTab`, `ProfileAvatarCard`). CSS `--xmas-*` al final de `index.css`. Spec `home/christmas_theme`. Tests `helpers/seasonalTheme`, `components/ChristmasTheme`, `components/SantaHat`.

### Ciclo 2026-12-03 (versión 1.9: vendedores y consultas por WhatsApp)
- ✅ Pestaña **Vendedores** (`dashboard/components/SellersTab`, `?tab=vendedores`, cuentas con `user.agency`): "Añadir vendedor" (nombre + WhatsApp, área sin 0 y número sin 15), consultas asignadas, quién recibe la próxima, pausar/reactivar, editar, eliminar. Spec `dashboard/sellers`; back `agencies/seller_rotation`.
- ✅ "Enviar consulta" lleva al interesado al WhatsApp del vendedor asignado en ciclo (o del publicador si no hay vendedores), con mensaje precargado; pestaña abierta en el click (`openPendingWindow`/`redirectToWhatsApp`). "Consultas Recibidas" muestra el vendedor asignado.

### Ciclo 2026-12-03 (versión 1.8: precios de planes e InfoMonedas)
- ✅ Nuevos precios (los manda el back, spec back `monetization/prices_2026_12`). Las landings `/publicar-gratis` y `/plan-fundador` leen el precio de cada plan de `GET /plans` con `usePlanPrices` (fallback a los valores fijos mientras carga o si falla); " /mes" → "por 30 días". Bug-card `auth/landing_plan_prices`, test `components/LandingPlanPrices`.

### Ciclo 2026-12-02 (versión 1.7: métricas del panel admin)
- ✅ Pestaña admin **Métricas** (`dashboard/components/metrics/`, spec `admin/metrics`): Tráfico (visitas, visitantes, páginas/sesión, % celular con variación vs. período anterior, visitas por día, mapa día × hora, dispositivo, origen, ciudades, navegador, sistema, páginas) y Propiedades y contactos (vistas, contactos por canal, formularios, conversión, por tipo y operación, ranking paginado y ordenable). Rango de fechas + filtros (dispositivo/origen; texto, operación, tipo, zona, provincia, ciudad, inmobiliaria, publicador, estado).
- ✅ Registro propio de visitas: `router/SiteTracker` + `useSiteTracking`; clics de WhatsApp desde la ficha y teléfono del anunciante (ahora `tel:`) con `useContactTracking`.
- ✅ **Moderación de propiedades** con los mismos filtros + paginado del backend (`AdminPropertiesTab` se alimenta solo).
- ✅ Secciones **Inmobiliarias** (valor por publicador: plan, contactos, conversión, destacadas, InfoMonedas) y **Reportes** (diario/semanal/mensual vs. anterior, CSV del período; los mails los manda el back). Botones CSV también en Tráfico y Propiedades.

### Ciclo 2026-11-30 (versión 1.6: progreso de la importación + publicar en lote)
- ✅ **Barra de la importación**: el back guarda el progreso fila por fila (antes por tramo de 20 → "0 de N" ~10 min). Front: polling también con la pestaña oculta, barra indeterminada "Preparando y descargando fotos…" hasta la primera fila, `me_properties` se refresca a medida que avanza.
- ✅ **Publicar borradores**: `PublishDraftsDialog` (confirmación + resultado), botón "Publicar" y casilla en cada borrador (`PropertyRow`), barra "Publicar seleccionadas (N)" (`PropertiesTab`), al terminar una importación con borradores, `ImportPublishPrompt` pregunta "¿Querés publicar todas las propiedades importadas ahora?" → "Publicar todas (N)" o "Dejarlas en borrador" (cerrar sin elegir = borrador; con 0 creadas no pregunta). Specs `dashboard/bulk_publish`, back `properties/bulk_publish`.
- ✅ Verificado que editar y guardar una propiedad importada (ubicación de ciudad, barrio null) mantiene su `location_id` (test `hooks/usePropertyFormImportedLocation`).

### Ciclo 2026-11-30 (versionado del sistema, dentro de la 1.5)
- ✅ **Regla de oro de versionado** (CLAUDE.md) + `CHANGELOG.md` + `package.json` `1.5.0`. `data/versions.js` con historial retroactivo 1.0 → 1.5 armado del git log (fechas reales de commits). `/versiones` y el link del footer ya existían desde 1.0; el footer muestra "Versión 1.5". (Se armó primero una 1.6 "historial de novedades" y se quitó a pedido del usuario: el versionado entra en la 1.5.)
- ✅ MAP limpiado: `AdminLayout` y `BackButton` ya no existen (borrados el 2026-11-02, `118a5ca`); se sacaron de la lista de componentes comunes.

### Ciclo 2026-11-28 (importación de propiedades por CSV)
- ✅ **"Publicar propiedad" del panel = menú** (`dashboard/components/PublishPropertyMenu`): "Crear publicación" (formulario, misma ruta) e "Importar desde CSV". Accesible (aria-haspopup/expanded, flechas, Escape devuelve el foco, click/touch afuera cierra). Deshabilitado igual que antes sin plan o sin cupo. El menú de usuario suma "Importar desde CSV" → `/dashboard?import=csv` (abre el modal).
- ✅ **`CsvImportModal`** (+ `CsvImportGuide`, `CsvImportResult`, contenido en `dashboard/csvImportGuide.js`): mini-guía (pasos, columnas obligatorias/opcionales con valores, reglas, qué pasa), "Descargar plantilla", drop zone, "Importando…" con progreso (polling) y resumen con filas con errores/avisos. El `importId` vive en `DashboardPage` (cerrar y reabrir sigue mostrando la importación). Spec `dashboard/csv_import`; backend spec `properties/csv_import`.

### Ciclo 2026-11-25 (InfoCasa Guía — Etapa 1)
- ✅ **Sección nueva `features/guide/`** (spec `guide/directory`; backend spec `guide/directory`, dominio `Guide`): `/guia` (buscador + 4 categorías con rubros y conteos), `/guia/buscar` (filtros en la URL: texto, categoría, rubro, provincia, "trabaja en la localidad", domicilio, local, cerca mío por geolocalización; paginado; el orden lo da el backend), ficha `/guia/publicacion/:slug` (galería, cobertura, horarios, video YouTube/Vimeo, contacto, consulta y "Pedir presupuesto") y perfil `/guia/:slug`. Entrada "InfoCasa Guía" en el nav (header/mobile) y el footer. Títulos/meta por página con `useDocumentMeta`.
- ✅ **Contacto**: `WhatsAppButton` ahora acepta `phone`/`message`/`variant="inline"`/`trackingParams` (sin props sigue siendo el flotante de soporte). `trackWhatsApp(pathname, extra)` reusa **`ic_whatsapp`** con `section: "guia"` + `guide_listing_id`/`guide_advertiser_id` (sin evento nuevo en GTM; en GTM se puede segmentar por `section`).
- ✅ **Panel** = pestaña "InfoCasa Guía" del dashboard para todos los roles (`?tab=guia`, sub-pestaña `?guia=publicaciones|consultas|visitas|perfil`): alta de perfil con términos, mis publicaciones (estado, motivo de rechazo, pausar/activar, duplicar, editar, eliminar), consultas recibidas (marcar leída) y visitas. Admin: pestaña "InfoCasa Guía" con moderación (aprobar / rechazar con motivo / suspender / editar textos / eliminar), anunciantes (suspender/reactivar) y ABM de categorías y rubros. Sin pestañas de suscripción/estadísticas (Etapa 2).
- ✅ **Ubicación en el mapa** en el alta/edición de publicaciones (reusa `property/MapLocationSelector`, opcional): sin coordenadas la publicación no aparece en el filtro "Cerca mío". Link "Solicitar asistencia" (→ `/contacto`) en el panel.
- ✅ **Registro → panel de la Guía**: `RegisterPage` respeta `location.state.next` (ruta interna) antes de la lógica por rol.
- Pendiente Etapa 2/3 (roadmap del backend): suscripciones, pagos, destacados, estadísticas; mapa, favoritos, calificaciones, denuncias.

### Ciclo 2026-11-24 (medición de conversiones con GTM)
- ✅ **`index.html`**: se sacaron el gtag de Google Ads y el Meta Pixel hardcodeados; queda solo **GTM `GTM-5W5C5Z79`** (head + noscript). Las etiquetas (Ads, GA4 `G-F8TH52L574`, Meta `1855426478797746`, TikTok) viven en el contenedor.
- ✅ **`lib/tracking.js`** reescrito: empuja `ic_sign_up` (sin valor, todos los registros), `ic_purchase` / `ic_subscribe` (monto real de MP que devuelve verify, `event_id mp_<payment_id>`, una vez por pago), `ic_lead` y `ic_whatsapp` (botón flotante). Se borró la marca `ic_just_registered` y el disparo en `WelcomePage`.
- ✅ Preferencias de pago mandan `_fbp`/`_fbc` al backend (Conversions API de Meta con dedup). **Backend:** spec `monetization/conversion_tracking` (mismo cambio, contrato de verify con `payment`).
- Spec `tracking/conversions`. Test `helpers/tracking`.
- ✅ **Vistas en tarjetas** — `PropertyCard` muestra `views_count` (el back lo expone en `GET /properties`).
- ✅ **Textos y contacto** — zona unificada "NOA, especializado en Tucumán" (bienvenida, publicar gratis, contacto, sobre nosotros, versiones), mensajes de lanzamiento sin exageraciones y email visible único `soporte@infocasa.com.ar`.

### Ciclo 2026-11-23 (tarjeta: botones de plano y video con pop-up)
- ✅ **`PropertyCard`** — la franja inferior de la foto ahora tiene **botones** de **plano** (solo si hay `floorPlanUrl`) y **video** (solo si hay un video `ready` con `url`). Al apretarlos se abre `common/PropertyMediaModal` (portal, fuera del `<Link>`: sus clics no navegan; cierra con X, fondo o Escape) con el video subido (selector si hay varios) o la imagen del plano. El resto de la tarjeta sigue llevando a la ficha.
- ✅ **Plano en el formulario** — `form/FloorPlanSection` (opcional, JPG/PNG/WEBP ≤ 10 MB, vista previa, reemplazar/quitar) en crear y editar. Viaja en el mismo multipart de la propiedad (`floor_plan`; `remove_floor_plan` si se quitó el que había). Estado en `usePropertyForm` (`useFloorPlanField`), validación en `propertyForm.helpers` (`validateFloorPlanFile`). Mapper: `floorPlanUrl` ← `floor_plan_url`. **Backend:** spec `properties/floor_plan` (mismo cambio).
- Spec `property/floor_plan`. Tests `components/PropertyCard`, `helpers/floorPlan`, `hooks/propertyMappers`.

### Ciclo 2026-11-23 (pop up de bienvenida + Plan Fundador en el Home)
- ✅ **`home/WelcomeModal`** — al abrir el Home aparece un modal de bienvenida a Infocasa con una tarjeta del **Plan Fundador** (200 propiedades, 6 meses sin costo) y CTA "Quiero mi Plan Fundador" → `/plan-fundador`; también "Seguir explorando" y X. Se muestra **una vez por navegador** (localStorage `infocasa_welcome_seen`; cualquier cierre lo marca) y **solo sin sesión** (`HomePage` pasa `enabled={!user}`; `/plan-fundador` redirige a `/profile` si hay usuario). Sin cambios de API.
- Bug-card `home/welcome_popup/bug-welcome-popup`. Test `components/WelcomeModal`.

### Ciclo 2026-11-20 (knip roto en CI)
- ✅ **`npm run knip` volvió a verde.** `vite.config.js` usaba `__dirname` para el alias `@`; como el proyecto es ESM (`"type": "module"`), knip no podía cargar el config, perdía el entry `index.html → src/main.jsx` y reportaba ~28 archivos "sin usar" y exports falsos (exit ≠ 0 en CI). El alias ahora sale de `fileURLToPath(new URL('./src', import.meta.url))`. Vite y Vitest siguen funcionando igual. Bug-card: `specs/quality/knip_vite_config/bug-knip-vite-dirname.md`.

### Ciclo 2026-11-20 (limpieza)
- ✅ **`vite.config.js` sin host de ngrok hardcodeado** — `server.allowedHosts` = `localhost` + la lista de `VITE_DEV_ALLOWED_HOSTS` (separada por comas) del `.env.local` de cada uno, p. ej. `VITE_DEV_ALLOWED_HOSTS=mi-tunel.ngrok-free.dev,.ngrok-free.dev`.
- ✅ Borrados los archivos basura de la raíz (`archivo1.txt` y los vacíos de comandos mal tipeados).

### Ciclo 2026-11-20 (pausar/reanudar sin saltear la moderación)
- ✅ **Botón pausar/reanudar** (`dashboard/PropertyRow`) — solo aparece para propiedades `published` o `paused`. Antes también ofrecía "Publicar" en borradores y pendientes, y el backend los publicaba sin moderación; ahora el backend responde `422` en esos casos (spec backend `properties/toggle_status_guard`). La etiqueta de estado muestra el estado real (Borrador / En revisión) en vez de "Pausada" para todo lo no publicado.
- Backend también: `/share/{id}` responde `404` si la propiedad no está publicada.
- Bug-card `quality/toggle_status/bug-toggle-publishes-drafts`. Test `components/PropertyRow`.

### Ciclo 2026-11-20 (destacados permanentes, súper destacadas y archivo por vencimiento)
- ✅ **Reglas nuevas** (spec backend `monetization/featured_and_archive`): destacar cuesta 1 destacado de la billetera, es permanente y una sola vez; con 1+ InfoMonedas la propiedad es **súper destacada** (`publication_type: "premium"`, calculado por el back); orden del marketplace: súper (más monedas primero) → destacadas → comunes. Se quitó el tipo "premium" elegible y `POST publications`.
- ✅ **Alta de propiedad** — `PublicationTypeSelector` ahora es "Visibilidad": Común/Destacada (según `user.featured_balance`) + InfoMonedas opcionales (hasta `user.infocoins_balance`). Todo viaja en el mismo `POST properties`; se borró `hooks/usePublications` (el front creaba una segunda publicación después del alta → 403 engañoso). Tras crear se hace `refreshUser()`.
- ✅ **Panel** — `PropertyRow`: botón **Destacar** (`FeaturePropertyModal` + `useFeatureProperty`) si no está destacada, badge Destacada/Súper destacada, estado **Archivada** con fecha de borrado y sin editar/destacar/asignar. Filtro "Archivado" en `PropertiesTab`. `AssignInfocoinsModal` lee `infocoinsCount` del objeto mapeado. `WalletModal` muestra destacados.
- ✅ **Refresco** — asignar monedas o destacar invalida billetera, `me_properties`, `publication_quota`, `["properties"]` (marketplace/home) y el detalle, y refresca el usuario (`invalidateAfterVisibilityChange`).
- ✅ **Aviso de archivo** — componente común `ArchivePolicyNote` (vence la suscripción → archivadas 30 días → se borran; con `variant="plan"` explica el límite del plan al volver): en `CreatePropertyPage`, `profile/SubscriptionPlans` y `PlanPickerModal`.
- Mappers: `isFeatured`, `archivedAt`, `archiveDeletesAt`. Tests `components/PropertyRow`, `components/PublicationTypeSelector`, `hooks/useInfocoins`, `hooks/propertyMappers`.

### Ciclo 2026-11-20 (suscripción = pago único, sin renovación automática)
- ✅ **Sin renovación automática** — decisión de producto: el plan pago es un **pago único** de Checkout Pro (30 días) y no se renueva solo. Se quitó el toggle "Pausar/Reactivar renovación" de `profile/SubscriptionStatusCard` y `common/PlanStatusCard`, el hook `useToggleAutoRenew` (de `useQrStats`) y la prop `isAutoRenew` (`DashboardPage` → `DashboardStats`). El backend quitó `PATCH subscriptions/toggle-auto-renew` y `user.subscription.auto_renew`.
- ✅ **Aviso "no se renueva"** — componente común `OneTimePaymentNote` (texto único `ONE_TIME_PAYMENT_TEXT`): se muestra en `CheckoutModal`, en las tarjetas de planes pagos (`profile/SubscriptionPlans`, `PlanPickerModal`), en `PlanStatusCard` y en `SubscriptionStatusCard`. Los precios de planes pagos dicen "por 30 días" en vez de "/mes"; el checkout ya no menciona el "sandbox".
- Vuelta de MP (backend): suscripciones → `/profile?payment=...` (`useMercadoPagoReturn`); infomonedas → `/payment/{estado}?purchase_id=...` (`PaymentResultPage`). Antes compartían las mismas URLs.
- Bug-card `quality/one_time_payment/bug-auto-renew-toggle`. Tests `components/CheckoutModal`, `components/PlanStatusCard`, `components/SubscriptionStatusCard`.

### Ciclo 2026-11-20 (boundary de `src/api/*` + infomonedas en react-query)
- ✅ **Boundary ampliado a todo `src/api/`** — el lint solo bloqueaba `api/api.js`, así que los módulos de endpoints (`api/infocoins.js`, `api/searchAlerts.js`) se importaban desde páginas sin que saltara nada. Ahora `no-restricted-imports` prohíbe `**/api/*` y `@/api/*` en `features/**` + `common/**`.
- ✅ **Llamadas directas movidas a hooks** — `PackageStorePage` (crear preferencia de MP) y `PaymentResultPage` (verificar el pago a la vuelta) usan el hook nuevo `useInfocoinPurchase` (`useInfocoinCheckout` + `useInfocoinPaymentResult`); la decisión de la vuelta de MP vive en helpers puros (`infocoinPurchase.helpers`). Fix colateral: con compra pendiente sin `purchase_id` ya no se manda `external_reference=infocoin_undefined`.
- ✅ **Infomonedas en react-query** — `useWallet` (key `["infocoins_wallet"]`), `usePackages` y `useAssignInfocoins` dejaron `useState/useEffect`. Asignar o verificar una compra invalida la billetera (y `me_properties` al asignar) → el saldo se actualiza en todas las pantallas. Misma API pública para los componentes.
- ✅ **`useSearchAlerts` movido** de `features/searchAlerts/hooks/` a `src/hooks/` (la capa de datos vive en un solo lugar).
- Bug-card `quality/api_boundary/bug-api-modules-boundary`. Tests `helpers/infocoinPurchase`, `hooks/useInfocoins`.

### Ciclo 2026-11-18 (tarjeta de propiedad: video y avatar)
- ✅ **`PropertyCard`** — la foto suma una franja inferior (`MediaBottomBar`): ícono de **video** (solo si hay al menos un video `ready` con `url`, mismo criterio que `PropertyVideos`) junto a la etiqueta de condición, y el **avatar** de quien publica (`owner.avatar_url`) a la derecha. El ícono es un indicador (la tarjeta entera sigue llevando a la ficha). **Backend:** ✅ resuelto el mismo 2026-11-18 — `PropertyResource.owner` ya incluye `avatar_url` y los listados (`PropertySearchController`, `PropertyController@index`) cargan `videos` ready (verificado en el código el 2026-11-20). Ícono de **plano**: ✅ hecho el 2026-11-23 (ver ese ciclo). Bug-card `property/card_badges/bug-card-video-avatar`. Test `components/PropertyCard`.

### Ciclo 2026-11-17 (versiones de la plataforma)
- ✅ **Versiones** — página `/versiones` (`VersionesPage`) con el historial cargado en `src/data/versions.js` (`VERSIONS`, la primera es la actual → `CURRENT_VERSION`). El footer muestra "Versión X" con link y suma "Versiones" en la columna Empresa. Arranca en **1.0** (lanzamiento). `package.json` → `1.0.0`. Para una versión nueva: agregarla arriba de `VERSIONS`. Test `components/VersionesPage`.

### Ciclo 2026-11-17 (videos de propiedades + 30 fotos)
- ✅ **Videos** (spec backend `properties/property_videos`) — `VideoUploader` en `PropertyForm` (hasta 3 videos, 200 MB c/u, MP4/MOV/WEBM). Al guardar, `uploadPropertyVideos` (hooks/useProperties) los sube **en partes de 5 MB** (`POST properties/{id}/videos` con `upload_id`/`chunk_index`/`total_chunks`) y muestra el avance (`uploadStatus` en el form). El backend los comprime a 720p en segundo plano: en edición se ven "Procesando…"/"falló"; en la ficha pública `PropertyVideos` muestra solo los `ready` (`preload="none"`). Al editar, los videos quitados se borran (`deletePropertyVideo`). Helpers puros en `features/property/videoUpload.helpers.js` (test `helpers/videoUpload`).
- ✅ **Fotos: tope 30** (`ImageUploader maxImages`) y subida **en tandas de 3** (`uploadPropertyImages`) para no pasar los 20 MB por request del nginx de prod ni los 20 archivos de PHP. Fix: el endpoint de imágenes devuelve un array plano y antes se leía `res.data` (quedaba `[]` → el orden de fotos nuevas al editar no se aplicaba).

### Ciclo 2026-10-06 (header de marca, planes, noticias NOA, amenities)
- ✅ **Header de marca (Layout)** — rediseño completo del header público con paleta corporativa (dorado `#ffda31` + rojo `#ff0019` + gris `#4a4a49`): fondo dorado, franja roja inferior, nav centrado con hover rojo, logo a la izquierda en desktop / centrado en mobile/tablet, sombra reforzada en páginas con fondo rojo (`RED_BACKGROUND_ROUTES = ["/sobre-nosotros", "/noticias", "/contacto"]`). Footer pasado a gris oscuro `#1a1a1a`. `AdminLayout` con logo agrandado (desktop `h-20`, mobile `h-14`, header mobile `h-10`). `Logo.jsx` apunta al nuevo imagotipo horizontal (`/img/imagotipo-horizontal.png`).
- ✅ **Páginas legales nuevas** — `SobreNosotrosPage` (`/sobre-nosotros`, contenido institucional del NOA + visor embebido de hoja membretada desde `/docs/hoja-membretada.pdf`), `NoticiasPage` (`/noticias`, noticias del NOA inmobiliario con filtros por categoría y provincia, paginación y fuentes clickeables a la nota original), `ContactoPage` (`/contacto`, formulario con validación local + datos de contacto).
- ✅ **Planes alineados al backend** — `SubscriptionPlans` con features dinámicas desde `property_limit`/`featured_limit`, filtrado por rol del usuario (owner ve 4 planes, agent ve 3, admin ve los 7), badges por nombre (`Plan Fundador`/`Más Elegido`) + badge dinámico `Tu Plan` en el plan activo, promo del Plan Fundador con vencimiento `10/11/2026`. `usePlans.js` simplificado: `fetchPlans` devuelve los planes crudos del backend (el front arma features/badges).
- ✅ **AmenitiesSection con chips** — rediseño a `flex-wrap` de chips togglables (activo: fondo azul + `Check`; inactivo: borde gris + círculo vacío). Se evita el corte de textos largos en desktop.
- ✅ **Fixes de JSX** — `DashboardPage`/`ProfilePage`/`PropertyDetailPage`/`SharePage` envueltos con `<>...</>` (Fragment) para resolver `Parsing error: Unexpected token {` / `Adjacent JSX elements must be wrapped`. `SharePage` sin `<Layout>` duplicado. `PropertyDetailPage` sin import muerto de `Layout`.
- 🔧 **Fitness function tuneada** — `max_lines` del scope `component` subido de **300 → 500** en `.ai/policies/architecture-policies.yaml` (para acomodar `Layout.jsx` con el header rediseñado). El resto de los límites (page 400, hook 250) sin tocar.

### Ciclo 2026-09-11 (mapa mostraba solo 12 marcadores)
- ✅ **Mapa `/explore` limitado a 12** — el mapa usaba `GET /properties/search` (paginado, `per_page=12`), así que traía solo 12. El backend agregó **`GET /properties/map`** (mismos filtros, sin paginar, trae todo de una; cada item con `coordinates.{lat,lng,exact}`). Fix front: `buildMapQueryString` (filtros sin paginación, reusa `buildFilterParts` con `buildSearchQueryString`), hook nuevo **`useMapProperties`** → `/properties/map`, `buildMapMarker` (mapea `coordinates.lat/lng` + `coordinatesExact`), y `ExplorePage` migra a `useMapProperties`. `ProvinceMap` plotea exactas como pin clusterizado y **aproximadas** (`exact === false`) como **área** (círculo ámbar + aviso "Ubicación aproximada"). Test `hooks/propertiesQuery` (search paginado vs. map sin paginar). Ver `specs/explore/map_filters_parity/bug-mapa-per-page.md`. Recordar: `/properties/map` público no trae borradores/pendientes y el mapa descarta sin coordenadas.

### Ciclo 2026-09-11 (vencimiento de plan, precios /mes, mobile del modal, verdes de CI)
- ✅ **Vencimiento del plan** — `me/publication-quota` ahora devuelve `expires_at` (ISO 8601 o `null`). `DashboardPage` lo pasa (`quota?.expires_at`) por `DashboardStats` → `PlanStatusCard` (nueva prop `expiresAt`), que muestra "Tu plan vence el {fecha}" o "Plan sin vencimiento". `null` = sin vencimiento; fallback a `plan.expiryDate` por compat.
- ✅ **Precios "/mes"** — los planes decían "/año"; corregido en `PlanPickerModal`, `profile/SubscriptionPlans` y `dashboard/CheckoutModal`.
- ✅ **Mobile del `PlanPickerModal`** — el modal de "Mejorar Plan" desbordaba en mobile (3 planes apilados sin scroll, recortados por el centrado). Ahora `max-h-[90vh] overflow-y-auto` + padding/redondeo responsive.
- ✅ **3.1 — Tablero +100 propiedades, pop-up de planes y cambio de correo** — `getPropertiesByUser` recorre todas las páginas de `me/properties` (antes cortaba en 100); `PlanPickerModal` rediseñado con el catálogo compartido `features/profile/planCatalog.js` (badges, ARS, beneficios); `profile/EmailForm` + `useAuthStore.updateEmail` (`PUT me/email`, pide contraseña actual).
- ✅ **Verdes de CI** — knip: se quitaron deps muertas (`html2canvas`, `qrcode.react`) y el export sin uso `fetchPublicationQuota`; tests: se neutralizó el animador WAAPI de framer-motion en el setup (ver sección Tests). `npm run knip`/`test` vuelven a salir con código 0.

### Ciclo 2026-09-09 (cupo de publicaciones en el selector)
- ✅ **(Superado 2026-11-20 por destacados permanentes: el selector usa la billetera, ya no los cupos featured/premium)** **Cupo destacadas/premium en "Tipo de Publicación"** — nuevo hook `usePublicationQuota` (`GET /me/publication-quota` → `{ plan, properties, featured, premium }`, cada uno `{ limit, used, available }`; `available === null` = ilimitado). `PublicationTypeSelector` lo consume: por tarjeta muestra "Te quedan N" (o "Cupo ilimitado") y **deshabilita** Destacada/Premium cuando `available <= 0`; Básica ahora también usa el bucket `properties` (muestra "Te quedan N" y se deshabilita si `properties.available <= 0`). Si la opción elegida se queda sin cupo, vuelve a Básica. Además el botón **"Nueva Propiedad"** del `DashboardPage` se deshabilita cuando `properties.available <= 0`. El backend sigue validando con **403** al publicar (no se confía solo en el front). Se recalcula en cada apertura (`staleTime: 0`) → descuenta tras publicar. Nota: el contador "X/Y" de `PlanStatusCard` sigue saliendo de `properties.length` (incluye borradores); migrarlo al endpoint es una mejora pendiente.

### Ciclo 2026-09-09 (Punto Infocasa / QR + limpieza de merge regresivo)
- ✅ **Punto Infocasa (QR) por propiedad** — `features/dashboard/components/QrModal.jsx`: genera **client-side** (canvas + `qrcode`) una imagen "Punto Infocasa" en alta resolución (2480×3508) con el QR de la propiedad embebido sobre `public/img/punto-infocasa-base.jpg`, con descargar (JPG) e imprimir. Se dispara desde un botón en `PropertyRow` (estado local `qrOpen`). Dep nueva: `qrcode`. Sin cambios de API (todo local).
- 🔧 **Limpieza de merge regresivo** — un merge desde una base vieja había revertido gobernanza y features (scripts `knip`/`map:check`/`api:surface` fuera de `package.json`, `jsdom` en vez de `happy-dom`, `Loader`/`LocationGateModal`/`Layout`/`HomePage`/`DashboardPage` y otros a versiones viejas, y resucitó código muerto: `AdminPage`, `useAdminData`, `useLeads`, `hooks/index`, `mock/data/cities`, `theme/aceTheme`, `PlanBadge`, `auth/ProfilePage`). Se restauró todo `src/` a `origin/production` conservando solo el QR, y se rehidrató `package.json` (gobernanza + deps del QR). **Pendiente:** `knip.json` tiene mal el `entry` (apunta solo a tests → 54 falsos positivos); no sigue los `import()` lazy del router — arreglar aparte.

### Ciclo 2026-08-19 (páginas legales)
- ✅ **Términos y Condiciones + Política de Privacidad** — feature `features/legal/` con dos rutas públicas (`/terminos-y-condiciones`, `/politica-de-privacidad`) linkeadas desde el footer de `Layout`. Contenido **estático** (sin datos/API ni lógica de negocio): `LegalDoc` (shell + primitivos `Section/Clause/P/UL/OL/Note`), páginas `TermsPage`/`PrivacyPage`, y `content/sharedLegal.jsx` (`DatosIdentificatorios` + `TituloIV` reusados por ambas). Refleja el documento legal "Integral V3.0". **Pendiente del ANEXO (no implementado aún):** links legales también en registro/checkout/carga de aviso, tooltip de "Domicilio Certificado", disclaimers al pie de calculadoras/simuladores y formularios de contacto, botón de arrepentimiento, y trazabilidad de aceptación (backend).

### Ciclo 2026-08-10 (marca en los preloads)
- ✅ **Preloads unificados con el isotipo de Infocasa** — `Loader` (`common/components/Loader.jsx`) es la **única fuente** para estados de carga de página/sección: isotipo de marca con `animate-heartbeat`. Nuevo prop `inline` (+ `className`/`label`) para cargar una sección dentro de un layout sin ocupar toda la pantalla. Se reemplazaron los spinners genéricos (`Loader2`) y el texto bespoke "Cargando propiedad premium…" por `<Loader>` en: `PropertyDetailPage`, `ExplorePage`, `SearchPage`, `FeaturedProperties` (home), `DashboardPage`, `EditPropertyPage`, `PropertyForm` (loadingRefs). Los spinners **chicos dentro de botones/inputs** (submit, autocomplete "Buscando…") **siguen con `Loader2`** (no son preloads). Test: `components/Loader`.

### Ciclo 2026-07-28 (UX + mobile + mapa)
- ✅ *(Histórico: `BackButton` y `AdminLayout` se eliminaron el 2026-11-02 como código muerto.)* **Navegación: botón "Volver" global** — `common/components/BackButton.jsx` (vuelve a la página anterior; si no hay historial, va al home). En `Layout` (todas las rutas menos home, dentro del header) y en el header mobile de `AdminLayout`. Se **quitó el enlace "Todas las Propiedades"** del header; su función pasó al buscador del home.
- ✅ **Home: buscador con dos salidas** — "Listado de propiedades" (submit/Enter → `/search` con filtros) y "Buscar en Mapa" (→ `/explore`). `useHomeSearch` separa acciones `list`/`map`. **El gate de ubicación SOLO se abre cuando NO hay dirección cargada** (input vacío y provincia sin verificar en la sesión): con dirección cargada navega directo a resultados sin pedir permiso. Se **quitó el select "Precio"**. El **Tipo** ahora usa `property_type_id` real (mismos ids que el panel de filtros) → queda seleccionado al llegar a `/search`.
- ✅ **Gate de ubicación endurecido** (bug-card `home/location-gate`) — `useUserProvince` distingue `denied` (permiso denegado por el navegador) de `blocked` (fuera de Tucumán/Santiago del Estero): el modal muestra copia propia ("Permiso de ubicación denegado") en vez de la de fuera de zona. `LocationGateModal` **bloquea el backdrop durante `checking`** (solo cierra en `blocked | denied | error`) para evitar la race con el callback de `getCurrentPosition` (antes se perdía el resultado `allowed` con el modal cerrado). Cerrar el gate **ya no resetea la pestaña de operación** (`useHomeSearch` sin `setOperation("")` en `handleGateClose`). Tests nuevos: `hooks/useUserProvince`, `hooks/useHomeSearch`, `components/LocationGateModal`.
- ✅ **Mapa (`/explore`) centrado en la búsqueda** — el home y el buscador del propio mapa pasan `lat/lng/bbox` (Geoapify; `useGeoapifyPlaces` ahora expone `bbox`) por la URL; `ExplorePage` arma un `focus` y `ProvinceMap` (componente `MapView`) hace **zoom al bbox/centro** en vez de a todo el país. El buscador del mapa **hace zoom** (ya no navega a `/search`) y viene **precargado** con lo buscado en el home.
- ✅ **Autocomplete de búsqueda por INVENTARIO** (reemplaza Geoapify) — `useLocationSearch` (+ helper `buildLocationSuggestions`, con test) sugiere en el home y en el filtro **solo ubicaciones con propiedades publicadas** (`/locations.properties_count > 0`), con sus coords reales. Resuelve dos bugs: el autocomplete no dependía de la key/dominio (fallaba en QA) y sugería lugares cuyo nombre no matcheaba el `city` real (→ 0 resultados). El **zoom** del mapa resuelve las coords por inventario (`findLocationFocus`, con test) cuando no vienen en la URL — se retiró `useGeoapifyGeocode`. Geoapify queda solo para creación de propiedad + gate de ubicación. Spec `explore/inventory_location_autocomplete` (front) / `properties/locations_property_count` (back).
- ✅ **Paridad de filtros listado ↔ mapa** — `/explore` pasó a ser **filter-driven por query params** (mismo esquema que `/search`; `/explore/:operation` queda como compat que siembra la operación). El mapa reusa `SearchFilters` (sidebar + drawer) y trae marcadores con **`useProperties(filters)`** (se retiró `useExploreProperties`). "Aplicar Filtros" re-busca en el mapa; el botón de cruce dice **"Ver listado"** (mapa) / **"Ver en el mapa"** (listado) y "Aplicar" quedó **debajo** del cruce. `searchToExploreUrl`/`exploreToSearchUrl` conservan **todos** los filtros; **"Todas las operaciones" funciona en el mapa**. Spec `explore/map_filters_parity`.
- ✅ **Sugeridas relacionadas con la propiedad vista** — el pool se acota a **misma operación + provincia** (`buildRelatedFilters`) vía `/properties/search` y se rankea por afinidad, en vez de traer `/properties` sin filtros (antes un temporario sugería ventas de otra zona).
- ✅ **Consulta (lead) precargada con el usuario logueado** — `usePropertyDetail` + `leadFormForUser` completan nombre/email/teléfono si hay sesión (solo campos vacíos; se re-precarga tras enviar).
- ✅ **`certification_document_url` = URL firmada temporal** — el backend endureció el archivo (disco privado + ruta `signed`); el front lo consume igual en `<img>`/`<iframe>` (la firma va en la query). Si expira, recargar el detalle.
- ✅ **Ajustes mobile-first** — overflow horizontal del detalle (breadcrumb que empujaba el ancho), flechas del lightbox visibles en touch (antes `opacity-0 group-hover`), y control de orden del listado (etiqueta oculta + flecha propia centrada) en mobile.

### Ciclo 2026-07-29 (cruce mapa ↔ listado)
- ✅ **Navegación cruzada mapa ↔ listado** — botón **"Ver propiedades en listado"** debajo del mapa (`ExplorePage` → `/search` con operación+ubicación vía `exploreToSearchUrl`) y botón **"Ver en el mapa"** en el panel de filtros, bajo el título "Filtros" antes de "Restablecer" (`SearchFilters`/`SearchPage` → `/explore/:op` vía `searchToExploreUrl`). Helpers puros nuevos: `features/explore/explore.helpers.js`, `searchToExploreUrl` en `search.helpers`. Ambos con test (`test/helpers/crossNav`, `test/components/SearchFilters`).
- ✅ **Ubicación del filtro → zoom en el mapa** — el autocomplete del filtro (`LocationAutocomplete`) ahora expone `onPick` con las coords de la sugerencia; `SearchFilters` las guarda y el botón "Ver en el mapa" arma un intent con `lat/lng/bbox` (solo si el texto sigue coincidiendo con lo elegido). `searchToExploreUrl` emite esas coords → el mapa hace zoom (mismo shape de URL que el home). Sin elegir sugerencia (texto suelto) → sin zoom fino, como antes (sin regresión).
- ✅ **Fix gate de ubicación por acentos** — Geoapify devuelve la provincia sin acento ("Tucuman") y la comparación exacta marcaba **fuera de zona** a usuarios de Tucumán. `useUserProvince.helpers.js` (nuevo: `normalizeProvince`/`isAllowedProvince`, con test) normaliza acentos/casing y tolera prefijo "Provincia de …"; `useUserProvince` usa el helper.

### Histórico
- ✅ **Moneda nativa / `price_usd` retirado** (spec `search/currency_native`). La búsqueda filtra por `currency` (`SearchPage` → `useProperties`, default por operación en el backend); creación/edición/reducción mandan solo `price_amount`/`price_currency`. Se eliminó la conversión inventada (`ARS/1000`).
- ✅ **`useFilterStore` eliminado** (era código muerto).
- ✅ **`sort` por precio ahora funciona** como orden **secundario** (backend `sort=price_asc|price_desc`; destacadas siguen primero). Spec `search/search_coherence`.
- ✅ **Filtro por inmobiliaria funciona** (`agency_id`; el estado `userId` se renombró a `agencyId`). Spec `search/search_coherence`.
- ✅ **Moderación + revisión de certificación (admin) — en el DashboardPage.** ⚠️ Corrección: la moderación original vivía en `features/admin/AdminPage.jsx`, que era **código muerto** (`/admin` → `Navigate` a `/dashboard`); **nunca fue accesible**. Se eliminó ese código muerto (`features/admin/**` + `useAdminData.js` + import lazy en `AppRouter`) y la feature se cableó en el panel real: nueva pestaña **"Certificaciones"** en `DashboardTabs` (admin, con badge del nº de pendientes) → `CertificationsTab` lista la cola (`pendingCertifications`, derivada en `useDashboardQueries`). Cada fila abre `CertificationReviewModal` con preview del documento (imagen `<img>` / PDF `<iframe>` / fallback link) + aprobar/rechazar (`moderateCertification` en `useDashboardMutations`, `PATCH /admin/properties/{id}/verify`). El dato ya llegaba (`certificationDocumentUrl`, backend `canSeePrivate`). Spec `admin/certification_review`.
- ✅ **Subida de imágenes arreglada** — se persisten vía `POST /properties/{id}/images` (antes se perdían). Spec `property/image_upload`.
- ✅ **Gestión de imágenes al editar** — borrar (`DELETE /images/{id}`) y reordenar/portada por drag (`PUT /images/order`). `PropertyForm` preserva `{id,url}` de las existentes; `ImageUploader` reordena; `EditPropertyPage` aplica borrado → upload → orden. Spec `property/image_management`.
- ✅ **Filtros avanzados de búsqueda** — el front cablea los filtros que el backend ya soportaba y estaban sin exponer: `province`, `department` (cascada desde `/locations`), `property_type_id` (tipos reales, no hardcode), `rooms_min`, `bedrooms_min`, `parking_spaces_min`, `condition`, `pets_allowed`, `professional_use`. `useProperties` arma la query vía `properties.query.js` (`buildSearchQueryString`, table-driven); UI en `SearchFilters`/`LocationAutocomplete`. Spec `search/advanced_filters`. *(Pendiente 2ª iteración: `features[]` amenities + `neighborhood` + rangos con máximo.)*
- ✅ **`ProfilePage` duplicado eliminado** — se borró el muerto `features/auth/pages/ProfilePage.jsx` (el router usa el de `profile/`). Spec `quality/governance_enforcement`.
- ✅ **Boundary de red con dientes + `fetch` de Nominatim movido a hook** — el `fetch` directo de `MapLocationSelector` pasó a `useGeocodeSearch` (capa de datos); el linter ahora prohíbe `fetch(`/`XMLHttpRequest` en `features/**`+`common/**` (`no-restricted-syntax`), no solo el import de `api/api.js`. Spec `quality/governance_enforcement`.
- ✅ **Código muerto barrido + guardia `knip`** — se sumó `knip` como gate de CI y en su primera corrida detectó y se eliminaron: 5 archivos huérfanos (`PlanBadge`, `hooks/index.js` barrel, `useLeads`, `mock/data/cities.js`, `theme/aceTheme.js`), 2 exports muertos (`getPublisherById`, `deleteProperty` en `useProperties`) y 3 exports innecesarios de-exportados. Se declaró `js-yaml` (usaba `.eslintrc.cjs` sin estar en `package.json`). Spec `quality/deadcode_guard`.
- 🟢 **`.env` con `VITE_GEOAPIFY_API_KEY` versionada** — key de front (pública), pero conviene revisar restricción por dominio.
- ✅ **`npm run test` — VUELTO a ser gate duro (CI).** Se migró el entorno de `jsdom` → **`happy-dom`** (sin binario nativo → sin el EPERM intermitente de Windows que lo había sacado del CI). La suite (36 tests) corre estable local y en CI. Sigue vigente el objetivo de **ampliar cobertura** en los hooks de datos críticos (`useAuth`, `useProperties`, `useLeads`, `usePlans`); ver `.ai/policies/architecture-policies.yaml` sección `testing`. **Nuevo test → parte del trabajo, no opcional.**

### Backlog de reconciliación de la fitness function (ratchet)
La fitness function (ESLint) arrancó verde vía **ratchet**: 16 archivos con deuda preexistente listados en `.eslintrc.cjs` (`LEGACY`). El gate **bloquea violaciones nuevas**; estas se saldan por spec y se sacan de `LEGACY` al refactorizar. **✅ RATCHET SALDADO (0):** los 16 se refactorizaron; `LEGACY = {}` está **vacío** → la fitness function ya **no tiene excepciones**, todo el código cumple los límites. Los 2 últimos: `PropertyCard` (complexity) → helpers `conditionBadge`/`locationText` + sub-componentes `CardMedia`/`CardPrice`/`CardTags`/`CardFeatures`; `HomePage` (524 líneas) → `useHomeSearch` (hook) + `HomeHero`/`HomeSearchBox`/`FeaturedProperties`/`HomeBenefits`/`HomeCTA` (spec `home/homepage_split`). Regla: **no reintroducir entradas** a `LEGACY`.

- **Boundary (UI→api directo)** — ✅ **categoría saldada.** `SearchPage`+`ProfilePage` vía `useAgencies` (spec `profile/agency_hook`); `PropertyForm` vía `usePropertyFormRefs` (spec `property/form_refs_hook`); `PropertyCard`→`useFavorites`, `ExplorePage`→`useProperties`, `CreatePropertyPage`→`usePublications` (spec `quality/boundary_cleanup`). El boundary UI→api queda **enforced** en toda la capa UI.
- **rules-of-hooks** — ✅ **categoría saldada.** `PropertyCard`/`PropertyMap`/`ProvinceMap`: hooks antes del `return` condicional (crash real; spec `quality/hooks_order_fix`). `useLeads`/`usePlans`/`useProperties`: el hack `getQueryClient` (que además **rompía la invalidación de cache** en las funciones exportadas de `useProperties`) → `useQueryClient()` incondicional + singleton en `src/lib/queryClient.js` (spec `quality/query_client_singleton`).
- **Tamaño/complejidad** — ✅ **categoría saldada (ratchet en 0).** *(salieron enteros: `PropertyCard` → helpers + sub-componentes y `HomePage` → `useHomeSearch` + secciones (spec `home/homepage_split`); `SearchPage` → `components/SearchFilters` + `components/LocationAutocomplete` + `search.helpers` (spec `search/advanced_filters`); `PropertyDetailPage` → `components/detail/` (spec `property/detail_split`); `ProfilePage` (591→200) → `components/` + `useMercadoPagoReturn` (spec `profile/profile_split`); `DashboardPage` (981→204) → `components/` (spec `dashboard/dashboard_split`); `PropertyForm` (1068→95) → `usePropertyForm` + `propertyForm.helpers` + `components/form/` (spec `property/property_form_split`); `useDashboardData` (352→51) → sub-hooks (spec `dashboard/dashboard_data_split`); `usePropertyDetail` + `mapProperty` → helpers puros (spec `property/detail_and_mapper_split`).)*

## Gobernanza
- `.ai/` — gobernanza propia del front (`context`, `policies`, `workflows`). Producto = compartido (pointer al backend).
- Fitness function: **ESLint con dientes** (`.eslintrc.cjs` lee `.ai/policies/architecture-policies.yaml`; reglas en `error` + `--max-warnings 0`; **`LEGACY` vacío → sin excepciones**). Boundary de red en `features/**`+`common/**`: prohíbe importar cualquier módulo de `src/api/` (`api/api.js` y los módulos de endpoints; `no-restricted-imports`) **y** `fetch(`/`new XMLHttpRequest()` (`no-restricted-syntax`). Corre en CI (`.github/workflows/ci.yml`) y en `.githooks/pre-commit` (que invoca eslint vía `node` directo, no `npm run`, para no depender de bash en Windows).
- **Guardia de código muerto: `knip`** (`knip.json`) — gate duro en CI (`npm run knip`). Detecta archivos, exports y dependencias huérfanos (lo que dejó pasar `AdminPage`/`ProfilePage` muertos). Debe quedar **limpio**.
- **Coherencia contrato↔front:** `npm run api:surface` (script `scripts/api-surface.mjs`) + checklist en STEP 3.5 del workflow. Extrae la superficie de API real y la diffea contra el contrato del backend. No es gate de CI (el contrato vive en otro repo); es la ritualización del chequeo que faltaba (causa raíz de los filtros de search ausentes).
- **Exactitud del PROJECT-MAP con dientes: `npm run map:check`** (`scripts/project-map-check.mjs`) — **gate duro** en CI y pre-commit. Deriva del código rutas/hooks/stores/componentes comunes y **falla si alguno no figura en este archivo**. Chequea PRESENCIA por nombre (no un touch → no se gamea bumpeando la fecha; no valida la descripción, eso sigue siendo criterio humano). Nace de que el mapa driftó (`BackButton`/`FooterLogo` quedaron fuera).
- Comandos clave: `npm run lint` · `npm run knip` · `npm run map:check` · `npm run api:surface` · `npm run test` · `npm run dev`.
- **Rediseño de filtros, mapa y marketplace (v2.5, 2ª entrega externa)** — `SearchModeControls` (operación + modo de búsqueda), `SearchFilters`/`SearchFilterFields` (reemplazan `MarketplaceFilters`), `useDraftResultCount` (total antes de aplicar), `ExploreFilterControls`, `useMapResultCount` + `visibleMapProperties` (conteo por zona). El home ya no usa `useLocationSearch` (eliminado; queda `useLocationSearch.helpers` para `findLocationFocus`).
- **Mapa por área** — `useNoaCatalog` carga los límites y el catálogo oficial por provincia. `useSearchArea` guarda y recupera el polígono activo. Mapa y listado conservan el identificador al cambiar de vista.
- **Búsqueda por texto** - `useTextSearch` solicita la interpretación desde el listado. `TextPropertySearch` presenta los filtros para confirmación y conserva el área activa al aplicarlos.
