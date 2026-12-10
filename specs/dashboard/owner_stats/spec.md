# Spec: Estadísticas simples y detector de duplicadas en el tablero

**Área:** `dashboard` · **Tier:** 3 (feature) · **Estado:** ✅ implementada (2026-12-09, versión 2.1)
**Backend:** specs `analytics/owner_stats` (`GET me/stats`) y `properties/duplicate_detection` (`GET me/properties/duplicates`).

## 1. Objetivo

Que cualquier anunciante (dueño o inmobiliaria), sin conocimientos de métricas, entienda en segundos cómo rinden sus avisos, y que pueda encontrar y limpiar propiedades cargadas más de una vez (frecuente tras importar CSV).

## 2. Alcance

- Solo roles que publican (no comprador, no admin). El admin sigue con su pestaña Métricas.
- **Panel "Cómo les va a tus propiedades"** (debajo de la fila del plan): períodos 7 / 30 / 90 días (default 30). Tres cifras grandes con su comparación en palabras ("12 más que los 30 días anteriores", verde/rojo/gris): veces que vieron tus propiedades, contactos que recibiste (con "N por formulario · N por WhatsApp · N por teléfono") y veces que las guardaron en favoritos. Consejo cuando hay publicadas sin visitas. "Tus propiedades más vistas" (hasta 3) y "Visitas día por día" (barras simples, se oculta sin visitas).
- **Botón "Detectar duplicadas"** en el encabezado, al lado de "Publicar propiedad" (siempre habilitado). Abre un modal que consulta el back al abrirse y lista grupos con sus motivos. Por propiedad: Ver (ficha), Editar, Pausar (solo publicadas), Eliminar (confirmación; al eliminar, la propiedad sale del grupo y un grupo con menos de 2 desaparece). Por grupo: "No son duplicadas" (se recuerda en este navegador, por usuario).
- Lenguaje llano: sin porcentajes de conversión ni jerga.

## 3. Datos

Solo por `hooks/useOwnerDashboard.js` (vía `api/ownerDashboard.js`). Eliminar/pausar invalidan `me_properties`, `properties`, `owner_stats` y `publication_quota`.

## 4. Tests

`src/test/components/OwnerDashboard.test.jsx`, `src/test/hooks/ownerStatsHelpers.test.js`.
