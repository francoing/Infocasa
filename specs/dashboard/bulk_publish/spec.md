# Spec: Publicar borradores (uno, seleccionados o todos los importados)

**Área:** `dashboard`
**Estado:** ✅ implementada (2026-11-30, versión 1.6)
**Fuentes relacionadas:** [.ai/product/README.md](../../../.ai/product/README.md) · `Backend-Inmobiliaria/.ai/contracts/api-contract.md` → `POST properties/bulk-publish` · backend spec `properties/bulk_publish` · spec `dashboard/csv_import`

---

## 1. Objetivo y valor

Tras importar propiedades por CSV quedan todas en borrador y la única forma de publicarlas era abrir "Editar" y guardar una por una. Ahora se publican desde la lista (una o varias) y al terminar la importación ("Publicar todas las importadas").

## 2. Reglas y comportamiento

- "Publicar" solo aparece en filas con estado **Borrador**. Publicadas, pausadas, en revisión y archivadas no cambian (pausar/reanudar sigue en su botón).
- Las reglas las aplica el backend: solo borradores editables, alquiler temporario → "en revisión", plan vigente obligatorio, no usa cupo extra. El front muestra el resultado (publicadas / en revisión / omitidas con motivo).
- Siempre se pide confirmación antes de publicar.
- Al publicar se refrescan "Mis propiedades", el listado público y el cupo.

## 3. Actores y accesos

Los mismos que ven "Mis propiedades" (dueños e inmobiliarias). El backend responde `403` a buyer o sin plan; el mensaje se muestra en el diálogo.

## 4. Contrato de API que consume

- `POST properties/bulk-publish` `{ ids }` → `{ published, pending_approval, skipped, results: [{ id, status, reason }] }`.
- `GET properties/imports/{id}` → `created_property_ids` (para "Publicar todas las importadas").

## 5. Capa de datos (hooks) y estado

- `src/hooks/usePublishDrafts.js` (mutation; invalida `me_properties`, `properties`, `publication_quota`).
- Helpers puros `src/hooks/publishDrafts.helpers.js` (ids de borradores, selección, texto del resumen, motivos, error).
- Estado de UI local: selección e ids a confirmar en `PropertiesTab`; la elección de la pregunta (sin elegir / dejadas en borrador / resultado) en `ImportPublishPrompt`. Sin store.

## 6. UI / UX

- Fila de borrador: casilla de selección + botón verde "Publicar".
- Barra sobre la lista (solo si hay borradores): "Seleccionar los N borradores" / "X de N borradores seleccionados" y "Publicar seleccionadas (X)" (deshabilitado con 0).
- Resumen de importación (`ImportPublishPrompt`): si la importación creó ≥ 1 borrador, junto al resumen (la lista de errores sigue visible) aparece "¿Querés publicar todas las propiedades importadas ahora?" con dos opciones: **"Publicar todas (N)"** (publica `created_property_ids`; el back saltea las que ya no estén en borrador y se muestra el resultado: publicadas / en revisión / salteadas con motivo) y **"Dejarlas en borrador"** (nota: "Podés revisarlas y publicarlas una por una (o varias a la vez) desde Mis propiedades."). La nota aclara que cerrar la ventana sin elegir las deja en borrador. Con 0 creadas no se pregunta. Esta pregunta ya es la confirmación (no abre otro diálogo).
- `PublishDraftsDialog`: título "¿Publicar esta propiedad?" / "¿Publicar N propiedades?", aclaración (aparecen en búsquedas, temporarios a revisión, sin cupo extra), Cancelar/Publicar; resultado con resumen ("2 publicadas · 1 omitida") y la lista de motivos; toast con el resumen. Cierra con X, Escape y fondo (no mientras publica).

## 7. Casos borde

- La lista cambia (filtros o publicación): la selección conserva solo borradores visibles.
- Sin plan vigente / error del backend: aviso rojo en el diálogo.
- Importación sin propiedades creadas: no se ofrece "Publicar todas".

## 8. Criterios de aceptación

1. "Publicar" en un borrador publica solo ese id (`components/PublishDrafts`).
2. Selección + "Publicar seleccionadas (N)" publica esos ids e invalida las queries.
3. Al terminar una importación con borradores pregunta; "Publicar todas (N)" publica `created_property_ids` y muestra el resultado; "Dejarlas en borrador" no publica; cerrar con la X sin elegir no publica; con 0 creadas no pregunta.
4. El resultado muestra omitidas con su motivo; los errores se muestran.
5. `npm run lint`, `test`, `knip`, `map:check` y `build` en verde.

## 9. Fuera de alcance

- Pausar/archivar en lote; destacar o asignar InfoMonedas en lote.
