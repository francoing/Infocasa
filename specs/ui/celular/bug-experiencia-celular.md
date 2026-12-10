# Bug-card: La versión para celular es funcional pero incómoda

**Área:** `home | property | dashboard` + layout común (transversal)
**Tier:** 2 · Mejora puntual (sin rutas, endpoints ni datos nuevos)
**Estado:** ✅ resuelta (v2.3)

---

## 1. Síntoma
Pedido del usuario (2026-12-10): el modo celular "quedó muy obsoleto, es funcional pero
estéticamente y en experiencia de usuario es bastante malo". Al recorrerlo a 390 px:
- Sin navegación a mano: todo pasa por el menú hamburguesa de arriba.
- Home de ~10.000 px de alto: el buscador quedaba debajo de la primera pantalla, destacadas,
  noticias y beneficios apilados en una columna larga.
- Ficha: grilla de fotos de escritorio achicada, breadcrumb y botones ocupando lugar, precio y
  formulario de contacto al final de la página (había que scrollear mucho para consultar).
- Panel: métricas y pestañas en una columna, botones del encabezado apilados.
- Botón de WhatsApp grande tapando contenido.

## 2. Causa raíz
Las pantallas se diseñaron para escritorio y en celular solo se apilaban (`grid-cols-1`);
no había patrones propios de celular (navegación inferior, carruseles, acciones fijas).

## 3. Fix
- **Navegación:** `common/components/MobileTabBar` (fija al borde inferior, no flotante),
  pestañas por rol desde `lib/mobileNav.js`; se oculta donde hay barra de acciones propia
  (ficha, guía de carga) y en login/registro. El `Layout` reserva su alto y los flotantes
  (WhatsApp, música, toasts) suben con `.above-tabbar`.
- **Home:** buscador en la primera pantalla; destacadas y noticias en carrusel deslizable;
  beneficios en 2 columnas; CTA y footer compactos.
- **Ficha:** galería deslizable a todo el ancho con contador y Compartir/Guardar sobre la foto,
  precio apenas debajo del título y barra fija `MobileContactBar` (Llamar si hay teléfono,
  Consultar → formulario `#contactar`). Relacionadas en carrusel.
- **Panel:** métricas en 2 columnas, pestañas deslizables, acciones del encabezado en grilla.
- Todo con prefijos `md:`/`lg:`: escritorio queda igual.

## 4. Capa afectada
- [x] Componente / Página (`src/features/` o `src/common/`) — layout y estilos
- [x] Helper puro (`src/lib/mobileNav.js`)

## 5. Verificación
- [x] `npm run lint` · `npm run test` · `npm run knip` · `npm run map:check`
- [x] Test `components/MobileNavigation` (pestañas por rol, ocultamiento, barra de contacto).
- [x] Navegador a 390 px, claro y nocturno: home, búsqueda, ficha y panel. Alto de página:
  home ~10.000 → ~5.500 px, ficha 6.023 → 3.897 px. Auditoría de contraste nocturno sin texto
  oscuro sobre fondo oscuro (solo un botón deshabilitado bajo 4,5:1).
