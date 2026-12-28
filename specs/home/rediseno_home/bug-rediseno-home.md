# Bug-card: Rediseño del Home (3.2)

**Área:** `home` (+ header en `common`)
**Tier:** 2 · Mejora (visual; sin rutas ni endpoints nuevos)
**Estado:** ✅ implementado, pendiente de aprobación visual del usuario

## 1. Pedido
Home profesional y sencillo, con los menos pasos posibles y menú a la izquierda, tomando a Fotocasa como referencia de patrones (no de marca) y con la estética de Infocasa. Quitar lo navideño.

## 2. Qué sobraba
Pop-up al entrar, buscador en columna con seis bloques, sección "Por qué Infocasa" y dos botones en el cierre.

## 3. Cambio
- Buscador en una fila: operación, lugar, tipo y Buscar; mapa e IA como salidas secundarias.
- Los tres perfiles del pop-up pasan a accesos fijos debajo del buscador.
- Header rojo con filete dorado, menú y logo blanco a la izquierda. (La primera versión, blanca, tenía "mucho blanco" según el usuario.)
- Paleta pedida: rojo y blanco principales; gris oscuro y dorado secundarios.
- Menú lateral con Comprar, Alquilar y Temporario directos.
- Tema navideño apagado con su flag.
- Sin cambios: el gate de ubicación al buscar sin lugar (`useHomeSearch`).

## 4. Capa afectada
- [x] Componente / Página

## 5. Verificación
- [x] lint, knip, map:check, tests y build
- [x] Capturas en 1440, 820, 390 y 320 px, modo claro y nocturno
