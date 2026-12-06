# Spec: Paridad de filtros listado ↔ mapa

**Área:** `explore` + `search`
**Tier:** 3 · Feature
**Estado:** Ajustes de paridad y paginación completados y verificados en QA local el 21/11/2026

---

## 1. Problema / objetivo
El listado (`/search`) filtra con un panel completo; el mapa (`/explore`) solo mostraba todas
las propiedades de una operación (sin filtros). Se quiere **paridad bidireccional**:
- Desde el listado se puede "Ver en el mapa" con los **mismos filtros**.
- Desde el mapa se puede "Ver listado" con los **mismos filtros**.
- Cambiar filtros en **cualquiera** de las dos vistas re-busca en esa vista.

## 2. Diseño
- **Filtros compartidos por query params** (mismo esquema `readFilters`/`filtersToUrlParams`).
  Ambas vistas leen y escriben los mismos parámetros.
- **`/explore` pasa a ser filter-driven** (query params). Se mantiene `/explore/:operation`
  como **ruta de compatibilidad** (enlaces viejos): si la URL no trae `operation`, se siembra
  desde el segmento de la ruta.
- **Datos del mapa**: `useMapProperties(filters)` consulta `/properties/map` con los filtros
  compartidos con `/properties/search`. El mapa recibe todas las coincidencias de una vez.
- **Cruce = conservar el query string, cambiar la ruta**:
  - listado → mapa: `/explore?<mismos params>` (+ coords para zoom si se eligió sugerencia).
  - mapa → listado: `/search?<mismos params>`.
- **UI del panel de filtros** (`SearchFilters`, reusado en ambas vistas):
  - La barra superior contiene **«Ver en el mapa»** o **«Ver listado»** y abre el panel por grupos.
  - En escritorio, la barra muestra accesos a Propiedad, Ubicación, Precio y Características. En móvil, el botón Filtros abre el mismo panel.
  - **«Aplicar filtros»** confirma el borrador. El cruce desde el panel lo confirma en la otra vista. Cerrar el panel descarta los cambios sin aplicar.
- **Zoom**: la URL conserva el punto de enfoque o el mapa lo obtiene del catálogo de ubicaciones.
  El foco se descarta al cambiar el lugar y queda fuera de los parámetros de la API.

## 3. Fuera de alcance
- Dibujar polígonos y buscar por área, texto o voz.

## 4. Verificación
- Buscar en el listado con filtros → "Ver en el mapa" → mismos resultados en el mapa.
- En el mapa, cambiar filtros + "Aplicar" → el mapa re-busca.
- "Ver listado" desde el mapa → listado con los mismos filtros.
- "Todas las operaciones" → la consulta no envía `operation`.
- Gates: lint · knip · map:check · test · build.

## 5. Plan revisado y criterios para esta tanda

1. Preparar regresiones para el recorrido completo y casos sintéticos de 0, 6, 7 y 12 coincidencias. El conteo del mapa incluye coincidencias sin coordenadas; los marcadores solo incluyen puntos representables.
2. Reutilizar una sola lectura y escritura de filtros para Inicio, listado y mapa. Conservar los enlaces con `type` y `/explore/:operation`. Probar igualdad de parámetros y de IDs con una consulta combinada, selección desde el catálogo, caracteres acentuados, listas de características y filtros de ubicación separados.
3. Mantener el comportamiento del botón de cruce, que aplica el panel visible en la nueva vista. Usar la URL como estado de los filtros aplicados, preservarla al recargar y volver atrás, comenzar en página 1 al cruzar o aplicar, y conservar los demás parámetros al paginar u ordenar.
4. Mostrar la navegación según la última página de Laravel. Corregir enlaces fuera de rango sin sumar una entrada al historial. Mantener la prioridad comercial y estabilizar el desempate entre avisos con la misma fecha.
5. Verificar cambios de foco y filtros, navegación en ambos sentidos en escritorio y móvil, reinicio, estados vacíos y los casos de página completa. Usar React y Laravel con MySQL aislado para la prueba integrada.

## 6. Resultado y repetición local

Con el [entorno de QA de la etapa 1](../../../../preparacion-infocasa/InfoCasa_Etapa_1.md#10-validación-local-del-20-de-noviembre-de-2026) en marcha, configurar `DB_DATABASE=infocasa_ui_qa` y ejecutar `php ../preparacion-infocasa/seed-ui.php --paridad` desde el backend. La opción agrega una muestra ficticia independiente al esquema de interfaz y puede repetirse sin duplicarla. Para repetir el conteo global de la etapa 1 usar el esquema de interfaz con solo su muestra original.

Abrir el listado en React apuntando a Laravel con `VITE_USE_MOCK=false`. Elegir alquiler en ARS, ciudad «Villa Paridad QA», barrio «Centro QA» y mínimo y máximo de dos dormitorios. Con esos filtros, revisar el listado y el mapa con estos precios máximos ficticios:

| Precio máximo | Resultados observados | Navegación observada |
|---|---|---|
| 0 | 0 | Listado y mapa muestran el estado vacío. |
| 600 | 6 | La única página no ofrece «Siguiente» y el mapa devuelve los mismos seis IDs. |
| 700 | 7 | Hay 6 en la primera página y 1 en la segunda. El mapa devuelve los mismos siete IDs y muestra que seis tienen ubicación representable. |
| 1200 | 12 | Las dos páginas de seis son completas. En la segunda no aparece «Siguiente». Un enlace con `page=99` se corrige a la página 2. |

En Chrome se verificaron ambos cruces, recarga, Atrás, cambio de orden, enlace histórico `/explore/Alquilar`, selección del catálogo con toque en móvil, cambio de barrio, descarte del encuadre anterior y restablecimiento. El encuadre viaja en la URL y queda fuera de la consulta a la API. El clic para cambiar de vista aplica los filtros que muestra el panel y empieza desde la primera página cuando el destino es el listado.

Pasaron 133 pruebas de React, la compilación, lint, knip y el control de estructura. PHPUnit pasó 27 casos de paridad, ranking, mapa y visibilidad sobre MySQL 8.0.45 en `infocasa_qa` (268 aserciones). La suite completa pasó 222 casos en SQLite (828 aserciones). Pint, contrato de API y controles de arquitectura y estructura también terminaron con código 0. Se mantiene el aviso de compilación de Vite sobre un archivo del tablero por encima de 500 kB.
