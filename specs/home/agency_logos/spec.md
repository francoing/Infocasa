# Spec: Carrusel de logos de inmobiliarias en el Home

**Área:** `home` · **Tier:** 3 (feature) · **Estado:** ✅ implementada (2026-12-10, versión 2.4)
**Backend:** spec `agencies/showcase` (`GET agencies/showcase`).

## 1. Objetivo

Mostrar de forma discreta las inmobiliarias que ya publican en Infocasa, para dar confianza a quien busca y visibilidad a quien publica.

## 2. Comportamiento

- Ubicación: Home, entre "Propiedades destacadas" y "Noticias". Título chico: "Inmobiliarias que ya publican en Infocasa".
- Logos en gris y semitransparentes; a color al pasar el mouse. Fondo blanco fijo por logo (también en modo nocturno).
- Con 6 o más logos, la fila se desplaza lento y en bucle; se frena con el mouse o el foco. Con menos, quedan fijos y centrados. Con "reducir movimiento" del sistema, fijos.
- Sin logos (o si falla la carga) la sección no aparece.
- Sin enlaces: es solo vitrina.

## 3. Datos

`useAgencyShowcase` (`hooks/useAgencies.js`), caché 10 min.

## 4. Tests

`src/test/components/AgencyLogosCarousel.test.jsx`.
