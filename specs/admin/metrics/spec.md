# Spec: Métricas del panel admin (tráfico y propiedades)

**Tier:** 3 (feature) · **Estado:** ✅ implementada (versión 1.7, 2026-12-02)
**Backend:** spec `analytics/admin_metrics` · contrato → sección "Métricas" de `api-contract.md`

## 1. Objetivo
Que el admin vea quién visita el sitio, a qué hora y desde qué dispositivo, y qué propiedades generan más contactos, con filtros. Cubre los 4 bloques del pedido: tráfico, propiedades, valor por inmobiliaria y reportes (panel, mails y CSV).

## 2. Registro de visitas (todas las páginas)
- `router/SiteTracker` → hook `useSiteTracking`: una `POST /track` por cambio de página pública. Ids aleatorios de visitante (`localStorage`) y sesión (`sessionStorage`); el referrer y los UTM de la primera página de la sesión acompañan a todas (helpers `siteTracking.helpers`).
- No se registra: admins, páginas privadas (`/dashboard`, `/profile`, `/payment`, `/welcome`, `/infocoins`, `/reset-password`).
- Clics de contacto (`useContactTracking`): WhatsApp desde una ficha (`WhatsAppButton`) y teléfono del anunciante (ahora link `tel:` en `PropertyContactForm`).
- Medir nunca rompe la UI (errores ignorados). Convive con GTM (`lib/tracking.js`), no lo reemplaza.

## 3. Pestaña "Métricas" (admin)
- `dashboard/components/metrics/AdminMetricsTab`: rango de fechas (7/30/90 días o desde/hasta) compartido por dos secciones.
- **Tráfico** (`TrafficSection`): visitas, visitantes únicos, páginas por sesión, % desde el celular (con variación vs. período anterior), visitas por día (`DailyChart`, con tooltip), mapa día × hora (`HourHeatmap`, escala de un solo tono), dispositivo, origen, ciudades, navegador, sistema y páginas más vistas (`BarList`). Filtros: dispositivo y origen.
- **Propiedades y contactos** (`PropertyMetricsSection`): vistas, contactos (formulario + WhatsApp + teléfono), formularios y conversión; series diarias de vistas y de contactos (dos gráficos, nunca doble eje); contactos por canal, estado de los formularios, tablas por tipo de propiedad y por operación; ranking paginado (`PropertyRankingTable`) ordenable por vistas / contactos / formularios / conversión.
- Filtros de propiedades (`PropertyFilterFields`, opciones de `GET admin/metrics/filters`): texto, operación, tipo, zona, provincia, ciudad, inmobiliaria, publicador, estado. Texto con debounce (`useDebouncedValue`).

## 3b. Inmobiliarias y Reportes
- **Inmobiliarias** (`PublishersSection`, `GET admin/metrics/publishers`): por publicador (con su inmobiliaria), plan (Vigente / Vencido / Sin plan, con vencimiento), propiedades publicadas/total, vistas, formularios, WhatsApp, teléfono, contactos, conversión, destacadas (total y + en el período) e InfoMonedas (período / total). Filtros: texto (nombre, email o inmobiliaria), estado del plan, orden, y los filtros de propiedades (desplegable). CSV.
- **Reportes** (`ReportsSection`, `GET admin/reports/summary`): Diario / Semanal / Mensual contra el período anterior (sin fecha = último período completo; se puede elegir una fecha). KPIs con variación, top propiedades e inmobiliarias, orígenes y dispositivos, filtros de propiedades y 4 descargas CSV del período (propiedades, inmobiliarias, tráfico por día, formularios). Aviso de los mails automáticos (los manda el backend).
- `CsvButton` (hook `useCsvExport` → `api.download`, nuevo método del cliente HTTP que devuelve `{ blob, filename }`). También en Tráfico (CSV por día) y en el ranking de Propiedades (CSV de propiedades y de formularios).

## 4. Moderación de propiedades con filtros
- `AdminPropertiesTab` usa los mismos filtros + paginado del backend (`useAdminPropertiesList`, key `["admin_properties", "list", …]` para que eliminar la refresque). La cola de certificaciones sigue leyendo `useDashboardQueries`.

## 5. Datos
- `api/analytics.js` (solo desde hooks) · hooks `useSiteTracking`, `useAdminMetrics` (`useTrafficMetrics`, `usePropertyMetricsSummary`, `usePropertyRanking`, `useMetricFilterOptions`, `useAdminPropertiesList`, `useDebouncedValue`) · helpers `adminMetrics.helpers`, `siteTracking.helpers`.

## 6. Criterios de aceptación (tests)
1. Helpers de tracking: páginas privadas, ids persistentes, origen de sesión, payload. (`helpers/siteTracking`)
2. `useSiteTracking` registra cada página pública, no a admins ni privadas; `useContactTracking` registra teléfono con la propiedad. (`hooks/useSiteTracking`)
3. Helpers de métricas: rangos, variación, mapa de calor, porcentajes, formatos. (`helpers/adminMetrics`)
5. Inmobiliarias con plan y filtro por estado; Reportes con variación y descarga CSV del período. (`components/AdminMetrics`)
4. Pestaña Métricas muestra tráfico, filtra por dispositivo, muestra ranking y filtra por inmobiliaria; Moderación filtra por operación y elimina. (`components/AdminMetrics`)
