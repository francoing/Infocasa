# CLAUDE.md — Router de gobernanza (Frontend)

> Índice de navegación para agentes de IA en el **frontend** (React). **No contiene contenido**, sólo enruta a la fuente correcta.
> Espeja el modelo de gobernanza del backend (`Backend-Inmobiliaria/CLAUDE.md`). El detalle vive en los archivos enlazados.

## PASO 0 — Clasificá el trabajo antes de cualquier otra cosa

> **Obligatorio.** El tier define el proceso. No saltear.

| Tier | ¿Cuándo? | Proceso |
| :--- | :--- | :--- |
| **TIER 1** · Hotfix/Tweak | Solo estilo, texto, prop, layout — sin lógica nueva | lint → commit → PROJECT-MAP si cambia estructura |
| **TIER 2** · Bugfix/Mejora | Lógica existente corregida o mejorada, sin feature nueva | bug-card → fix → lint → PROJECT-MAP |
| **TIER 3** · Feature | Capacidad nueva, ruta nueva, endpoint nuevo | spec completa → workflow create-feature |

→ Ver árbol de decisión completo: [.ai/workflows/triage.md](.ai/workflows/triage.md)

---

## ⭐ Regla de oro: versionado

> **Obligatorio en cada cambio al sistema.** Versión actual: **1.10** (ver `src/data/versions.js`).

- **Cada cambio sube la versión menor**: 1.0 → 1.1 → 1.2 … (1.10 → 1.11). **La versión mayor (2.0, 3.0) solo cuando el usuario lo pida explícitamente.**
- **Front y back comparten el mismo número** de versión del sistema. Si un cambio toca los dos repos, es una sola versión en ambos.
- Cada versión nueva se registra en **tres lugares** (los tres en el mismo commit/PR):
  1. **Página pública** `/versiones` → agregar la entrada **arriba** de `VERSIONS` en [src/data/versions.js](src/data/versions.js) (`version`, `date` ISO, `title`, `highlights`). La primera es la actual y la muestra el footer.
  2. **CHANGELOG técnico interno** → [CHANGELOG.md](CHANGELOG.md) (y el `CHANGELOG.md` del back si el cambio lo toca).
  3. **Número de versión** → `package.json` `"version"` = `"X.Y.0"` (semver con parche siempre 0) + `package-lock.json`. En el back: `config/app.php` `'version'` (env `APP_VERSION`, default = la versión actual).
- **Notas públicas** (`versions.js`): solo funcionalidades nuevas, contadas para usuarios y en lenguaje simple. **PROHIBIDO** incluir endpoints, rutas de API, stack/librerías, infraestructura, servidores, configuración, variables de entorno, nombres de tablas, vulnerabilidades o bugs de seguridad corregidos (eso, como mucho, "Mejoras de seguridad y estabilidad"). El detalle técnico va al `CHANGELOG.md`.
- El test `src/test/components/VersionesPage.test.jsx` verifica que `package.json` (mayor.menor) coincida con `CURRENT_VERSION` y que el historial esté ordenado.

---

## Qué leer según lo que vayas a hacer

| Necesito… | Voy a… |
| :--- | :--- |
| Saber el **estado real** del front (rutas, features, stores, hooks) | [PROJECT-MAP.md](PROJECT-MAP.md) — **leer SIEMPRE primero** |
| Ver **qué cambió en cada versión** (técnico) | [CHANGELOG.md](CHANGELOG.md) · notas públicas en [src/data/versions.js](src/data/versions.js) |
| Entender el **negocio** (visión, actores, reglas) | **capa compartida** → [.ai/product/README.md](.ai/product/README.md) (apunta al backend, canónico) |
| Conocer el **contrato de API** (rutas, shapes, filtros) | `Backend-Inmobiliaria/.ai/contracts/api-contract.md` — **el front consume, no edita** |
| Respetar la **arquitectura** (capas React, prohibiciones) | [.ai/context/architecture.md](.ai/context/architecture.md) |
| Aplicar **convenciones** de código/estilo | [.ai/context/conventions.md](.ai/context/conventions.md) |
| Conocer **límites medibles** (tamaño, complejidad, boundaries) | [.ai/policies/architecture-policies.yaml](.ai/policies/architecture-policies.yaml) |
| **Clasificar el trabajo** (¿qué tier?) | [.ai/workflows/triage.md](.ai/workflows/triage.md) — **PASO 0 siempre** |
| **Arreglar un bug / mejora puntual** (TIER 2) | copiar [.ai/workflows/bug-card.template.md](.ai/workflows/bug-card.template.md) → `specs/{area}/{feature}/bug-{nombre}.md` |
| **Implementar una feature** (TIER 3, paso a paso) | [.ai/workflows/create-feature.workflow.md](.ai/workflows/create-feature.workflow.md) |
| Escribir una **spec** nueva (TIER 3) | copiar [.ai/workflows/spec.template.md](.ai/workflows/spec.template.md) → `specs/{area}/{feature}/spec.md` |
| **Auditar la salud de la gobernanza** | [.ai/GOVERNANCE-HEALTH.md](.ai/GOVERNANCE-HEALTH.md) — completar cada ~4 semanas |

## Capas del sistema de gobernanza

```
Capa 1 · GOBERNANZA (el CÓMO, estable)     → .ai/context · .ai/policies · .ai/workflows
Capa 2 · PRODUCTO   (el QUÉ del negocio)    → COMPARTIDO: Backend .ai/product/ (canónico) — ver .ai/product/README.md
Capa 3 · SPECS      (QUÉ por feature)       → specs/{area}/{feature}/spec.md
Capa 4 · ESTADO     (memoria viva)          → PROJECT-MAP.md
```

## El ecosistema (back ↔ front)

- **Dónde está el backend:** se cita como `Backend-Inmobiliaria/`; en la máquina de desarrollo el clon local se llama `backend-infocasa-production` (hermano de este repo). Mismas rutas internas (`.ai/contracts/api-contract.md`, `.ai/product/`).

- **`product/` es único y vive en el backend.** El front NO lo duplica: lo consume vía [.ai/product/README.md](.ai/product/README.md). Las reglas de negocio, actores y visión son las mismas para ambos.
- **El contrato de API** (`Backend-Inmobiliaria/.ai/contracts/api-contract.md`) es el límite. El backend lo mantiene; el front lo **respeta**. Si algo del front no calza con el contrato, el contrato manda (o se abre un cambio en el backend).
- **El orden de resultados lo impone el backend** (destacadas primero, INVIOLABLE). El front nunca reordena para ocultarlas.

## Jerarquía de fuentes de verdad (ante conflicto)

```
Código real  >  PROJECT-MAP.md  >  api-contract.md (backend)  >  specs/{feature}/spec.md  >  product (backend)  >  .ai/context
```

## Reglas de oro

1. **Clasificá el trabajo primero** (triage.md). El tier determina todo lo que sigue.
2. **Leé `PROJECT-MAP.md` antes de tocar nada**; no re-explores todo el repo salvo que sea necesario.
3. **Spec/bug-card antes que código.** TIER 3 → spec completa (STOP RULE). TIER 2 → bug-card. TIER 1 → sin doc.
4. **Datos solo por `hooks/`.** Ningún componente/página importa nada de `src/api/` (ni `api.js` ni los módulos de endpoints como `api/infocoins.js`) ni hace `fetch` directo; el lint lo bloquea (ver `.ai/context/architecture.md`). Los hooks viven en `src/hooks/`, no dentro de `features/`.
5. **Actualizá `PROJECT-MAP.md`** al terminar (es lo primero que driftea; el pre-commit te lo recuerda). `map:check` solo verifica rutas, hooks, stores y componentes comunes: los **endpoints nuevos** (sección "Contrato con backend") y los **archivos nuevos de `src/api/`** se agregan a mano.
6. Antes de finalizar, los **gates duros** (todos corren en CI): `npm run lint` (fitness function) · `npm run knip` (código muerto) · `npm run map:check` (exactitud del PROJECT-MAP) · `npm run test` (Vitest sobre happy-dom). **Los tests son gate:** toda **funcionalidad importante nueva** (botón con lógica de navegación/acción, componente nuevo, hook nuevo, helper con lógica) **suma su test**; no se baja el gate para "pasar" (detalle en [architecture-policies.yaml](.ai/policies/architecture-policies.yaml) → `testing.reglas`).
7. **Versioná el cambio** (ver "Regla de oro: versionado" arriba): versión menor + `versions.js` + `CHANGELOG.md` + `package.json`.
8. **Armá PR según el criterio** (ver [conventions.md](.ai/context/conventions.md) → "Criterio para armar PR"): directo a `QA` si el cambio es ≤3 archivos y 1 módulo; **PR** si es más grande, cruza módulos, o toca contrato de API / seguridad-auth / deploy-infra. **`production` solo por promoción vía PR.**
