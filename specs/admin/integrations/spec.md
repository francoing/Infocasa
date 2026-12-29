# Spec: Servicios externos (admin/integrations)

**Área:** `admin` · **Tier:** 3 · **Estado:** ✅ implementada (3.5) · Back: `analytics/integrations_status`

Admin → Métricas → **Servicios externos**:
1. **Consultas a Google Maps este mes**: barra contra las 10.000 gratis (verde, ámbar desde 80%, roja al pasarlas), precio de cada 1.000 en dólares y en pesos con dólar tarjeta + IVA, y costo estimado si se pasó el cupo.
2. **Estado de las claves**: Mercado Pago, OpenRouter, Google Maps, Meta, correo y Geoapify, con qué hacer en cada caso y "Revisar ahora". Nunca se muestra una clave.
3. Geoapify se prueba desde el navegador (`checkGeoapifyKey`): su clave vive en el front y solo funciona en el dominio. Usa una consulta de su cupo.

No se anuncia en `/versiones` (panel admin). Test: `IntegrationsSection.test.jsx`.
