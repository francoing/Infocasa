# Bug-card: Precios de las landings de planes fijos en el código

**Área:** `auth`
**Tier:** 2 · Bugfix / Mejora puntual
**Estado:** ✅ resuelta (2026-12-03, versión 1.8)

---

## 1. Síntoma
`/publicar-gratis` y `/plan-fundador` mostraban los precios de los planes escritos a mano en la página. Cada cambio de precio en el back (spec back `monetization/prices_2026_12`) obligaba a acordarse de editar el front, y decían " /mes" aunque los planes son pago único por 30 días.

## 2. Causa raíz
Componente / Página: los arrays `planesDueño` / `planesAgente` tenían `price` fijo. Además, `GET /plans` solo devolvía planes de dueño a invitados (las landings redirigen a los usuarios logueados), así que la landing de inmobiliarias no podía leerlos: el back suma `?target_role=agent` para invitados.

## 3. Fix
- Hook nuevo `src/hooks/usePlanPrices.js` (`usePlanPrices(targetRole, fallback)` + `mergePlanPrices` puro): lee `GET /plans` y devuelve `{ [id]: price }`, con fallback a los valores fijos mientras carga o si falla.
- `PublicarGratisPage` (ids 1–3) y `PlanFundadorPage` (ids 4–7, `targetRole: "agent"`) usan el hook; layout sin cambios.
- " /mes" → "por 30 días". "Duración: 6 meses" del Plan Fundador sin cambios.

## 4. Capa afectada
- [x] Hook (`src/hooks/`)
- [ ] Store (`src/store/`)
- [ ] Componente / Página (`src/features/` o `src/common/`)
- [ ] Router (`src/router/`)

## 5. Verificación
- [x] `npm run lint` verde
- [x] Test Vitest: `src/test/components/LandingPlanPrices.test.jsx`
- [x] `PROJECT-MAP.md` actualizado
