# Spec — Vendedores de la inmobiliaria y consultas por WhatsApp en ciclo (front)

> Versión 1.8 · 2026-12-03 · TIER 3 · Back: spec `agencies/seller_rotation`.

## Qué pidió el usuario
- En el panel de la inmobiliaria, un lugar "Añadir vendedor" para cargar los WhatsApp de sus vendedores.
- Cuando un interesado toca "Enviar consulta" en una propiedad: mail a la inmobiliaria (qué propiedad, quién) y el interesado va al WhatsApp de un vendedor con un mensaje "Estoy interesado en <propiedad>".
- Reparto en ciclo: con 3 vendedores y 6 consultas → 1, 2, 3, 1, 2, 3.

## Comportamiento
- Pestaña **Vendedores** (`?tab=vendedores`) visible para usuarios no admin con `user.agency`. El back exige ser admin de la inmobiliaria (403 → mensaje).
- Alta: nombre, código de área (sin 0), número (sin 15). Se normaliza (`normalizeSellerPhone`) y se valida área + número = 10 dígitos.
- Lista: celular, consultas asignadas, badge "Recibe la próxima consulta" (`is_next` del back), "Pausado" si está inactivo. Pausar/Reactivar, editar, eliminar (las consultas anteriores se conservan).
- Consulta: el form de la ficha sigue igual (precargado con los datos del usuario). Al enviar se abre una pestaña en el mismo click; con la respuesta se la redirige a `contact.whatsapp_url`. Sin link (publicador sin celular válido) se cierra y se muestra el éxito clásico. Botón "Abrir WhatsApp" de respaldo en el éxito.
- Consultas Recibidas muestra el vendedor asignado.

## Tests
`components/SellersTab`, `hooks/sellersHelpers`.
