# Spec: Ubicación confirmada al publicar (location_pin)

**Área:** `property` · **Tier:** 3 · **Estado:** ✅ implementada (3.5) · Back: `properties/location_integrity`

## Problema
La dirección escrita y el pin eran dos datos sin relación: se podía publicar "San Martín 500" con el pin en
cualquier lado, sin pin o en otra provincia. Además la búsqueda usaba "Capital" como ciudad, el centro de
la calle pasaba por exacto, el pin no se arrastraba y una respuesta tardía de la red lo movía.

## Reglas
1. Hay **un solo campo de dirección**: el buscador del mapa. Lo que se escribe mueve el pin, se elija o no una sugerencia.
2. La búsqueda usa la ciudad elegida (o la principal del departamento) y prioriza su zona.
3. Si aparece la calle pero no la altura, o no aparece nada, se avisa y se pide marcar el punto.
4. El pin se arrastra o se marca tocando el mapa. La última acción de la persona gana a cualquier respuesta de red.
5. Para publicar hay que tocar **"El pin está bien"**. Cambiar dirección, pin, provincia o departamento obliga a confirmar de nuevo.
6. El pin tiene que caer en el departamento elegido (tolerancia 3 km). Cambiar de provincia lo descarta.
7. Al editar sin tocar el lugar no se pide nada, salvo dirección visible sin pin. `location_confirmed` se manda solo si la persona confirmó.
8. Un pin no asigna un barrio cuyo punto es el mismo de la ciudad: se guarda la ciudad.

## Fuera de alcance
La Guía usa el mismo selector, con ubicación opcional y sin confirmación.

## Verificación
`src/test/components/MapLocationSelector.test.jsx`, `src/test/hooks/propertyLocation.test.js`, `src/test/components/PropertyFormWorkflow.test.jsx`.
