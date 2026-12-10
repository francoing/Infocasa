# Bug-card: Modo nocturno con letras oscuras sobre fondo oscuro

**Área:** `home | search | property | dashboard | admin | profile | legal` (transversal)
**Tier:** 2 · Bugfix / Mejora puntual
**Estado:** ✅ resuelta (v2.2)

---

## 1. Síntoma
Con el modo nocturno activo (tuerca del header → "Modo nocturno") varias áreas mostraban texto
oscuro sobre gris oscuro: menú lateral del header, "¿Necesitas ayuda?", Sobre nosotros,
Versiones, filtros de Noticias, chips de estado del panel (Borrador / Pausada), avisos
verdes/ámbar, el botón "Últimos 30 días", el texto rojo de etiquetas y precios, etc.
Además los chips y avisos de estado seguían con fondo claro (manchas blancas/amarillas).

## 2. Causa raíz
La capa `html.dark` de `index.css` (v1.11) solo traducía las utilidades de color más comunes
(`bg-white`, `text-slate-*`, `border-slate-*`…). Quedaban sin traducir:
- grises de marca arbitrarios (`text-[#4a4a49]`, `text-[#0a192f]`, `text-[#1a1a1a]` y sus `/opacidad`);
- toda la familia de estados (`red/rose`, `emerald/green`, `amber/yellow`, `purple`) en fondo, texto y borde;
- textos rojos de marca (`text-blue-600` = `#ff0019`, que sobre gris no llega a contraste AA);
- variantes `hover:` / `disabled:` / `group-hover:`;
- colores en `style={{ … }}` inline (Versiones, Noticias), que ninguna capa CSS puede pisar.
No había un criterio por **función** del elemento ni un control que avisara al sumar clases nuevas.

## 3. Fix
- Nueva hoja `src/styles/dark-mode.css` (importada en `main.jsx` después de `index.css`), que reemplaza la capa vieja de `index.css`. Define **tokens por función** y traduce cada utilidad a su token (tabla abajo).
- `VersionesPage` y `NoticiasPage`: los colores inline pasan a clases (`text-[#4a4a49]`, `bg-[#ffda31]`…), así la capa los traduce.
- Test `src/test/helpers/darkModePalette.test.js`: recorre `src/`, detecta toda utilidad "de modo claro" (fondo claro, texto oscuro, borde claro, azul marino) y falla si no está traducida en `dark-mode.css`. También verifica que los fondos sean grises neutros.

## 4. Capa afectada
- [x] Componente / Página (`src/features/` o `src/common/`) — estilos globales

## 5. Verificación
- [x] `npm run lint` · `npm run test` · `npm run knip` · `npm run map:check`
- [x] Auditoría de contraste en navegador (script que mide texto vs. fondo efectivo) en 17 rutas en modo nocturno: inicio, panel del dueño (con sus pestañas y el modal de duplicadas), ficha, marketplace, explorar, perfil, alta de propiedad, Sobre nosotros, Contacto, Versiones, Noticias, Guía, Publicar gratis, Plan fundador, InfoMonedas, Compartir, Login. Las pantallas de admin se cubren con el test estático (con datos de prueba no cargan). Sin texto oscuro sobre fondo oscuro; lo único bajo 4,5:1 es texto blanco sobre rojo de marca (igual que en modo claro) y un botón deshabilitado.

---

## Inventario de elementos por función → token

Los componentes se siguen escribiendo en modo claro con Tailwind. En modo nocturno cada
utilidad se traduce según **para qué sirve** el elemento:

| Función | Ejemplos de uso | Utilidades de modo claro | Token nocturno | Valor |
| :--- | :--- | :--- | :--- | :--- |
| Fondo de página | `body`, secciones grandes, landing azul marino | `bg-slate-50`*, `bg-[#0a192f]` | `--ic-bg` | `#0a0a0a` |
| Superficie (tarjeta, panel, header, modal, menú, dropdown) | tarjetas de propiedad, paneles del dashboard, formularios | `bg-white`, `.glass-card`, `bg-[#112240]` | `--ic-surface` | `#1f1f1f` |
| Superficie hundida (sección suave, campo de formulario) | filtros, inputs, select, textarea | `bg-slate-50`, `bg-gray-50`, inputs | `--ic-surface-sunken` | `#141414` |
| Superficie elevada (hover, chip neutro, pestaña inactiva) | filas al pasar el mouse, chips | `bg-slate-100`, `hover:bg-slate-50/100` | `--ic-surface-raised` | `#2a2a2a` |
| Superficie fuerte (deshabilitado, track, separador grueso) | botones deshabilitados, barras | `bg-slate-200/300`, `disabled:bg-*` | `--ic-surface-strong` | `#363636` |
| Barra translúcida | barras flotantes sobre contenido | `bg-white/70…95` | `--ic-overlay` | `rgba(31,31,31,.94)` |
| Texto principal (títulos) | `h1–h3`, nombres, precios neutros | `text-slate-900/800`, `text-[#0a192f]`, `text-[#1a1a1a]`, `text-[#4a4a49]` | `--ic-text` | `#ededed` |
| Texto de cuerpo / etiquetas | párrafos, labels | `text-slate-700`, `text-[#4a4a49]/80…90` | `--ic-text-2` | `#d0d0d0` |
| Texto secundario / ayudas | subtítulos, fechas, metadatos | `text-slate-600/500`, `text-[#4a4a49]/60…75` | `--ic-text-3` | `#a3a3a3` |
| Texto terciario / placeholder / íconos apagados | placeholders, íconos | `text-slate-400`, `placeholder:*` | `--ic-text-4` | `#8a8a8a` |
| Borde normal | tarjetas, inputs | `border-slate-200/300`, `border-gray-200` | `--ic-border` | `#3a3a3a` |
| Borde suave / divisores | separadores de listas | `border-slate-100`, `divide-slate-100` | `--ic-border-soft` | `#2c2c2c` |
| Botón primario rojo (marca) | Buscar, Publicar, Activar plan | `bg-blue-600` (= `#ff0019`) | `--ic-brand` (sin cambio) | `#ff0019` |
| Texto/links rojos de marca | precios, etiquetas, "Ver más" | `text-blue-600…950`, `text-[#ff0019]` | `--ic-brand-text` | `#ff5a66` |
| Fondo suave de marca | chip "Dueño", resaltados | `bg-blue-50/100` | `--ic-brand-soft` | `rgba(255,0,25,.13)` |
| Botón oscuro secundario | "Ver propiedades", tooltips | `bg-slate-900 text-white` | `--ic-inverse` / `--ic-on-inverse` (invertido) | `#ededed` / `#0a0a0a` |
| Estado: error / peligro | errores, eliminar, bajas | `bg/text/border-red-*`, `rose-*` | `--ic-danger-*` | texto `#ff8080` |
| Estado: éxito | publicada, verificada, subas | `emerald-*`, `green-*` | `--ic-success-*` | texto `#5ee08f` |
| Estado: aviso | borrador, pausada, pendiente | `amber-*`, `yellow-*` | `--ic-warning-*` | texto `#fbc94a` |
| Estado: info | etiquetas informativas | `purple-*` | `--ic-info-*` | texto `#c9b8ff` |
| Isla clara (se queda clara) | chips dorados `#ffda31`, badge "Destacada" ámbar | `bg-[#ffda31]`, `bg-yellow-400`, `bg-amber-300/400` | texto `--ic-text-on-light` | `#141414` |

\* `bg-slate-50` se usa tanto de fondo de página como de sección suave; va a `--ic-surface-sunken`, que funciona en ambos casos.

**Reglas de la paleta**
1. Fondos solo **grises neutros** (R = G = B). Nada de azul ni verde oscuro como fondo (lo verifica el test).
2. Los tintes de estado son translúcidos y bajos (9–13 %) para que no se lean como "fondo verde/azul".
3. Fotos, mapas y fondos con imagen no se tocan.
4. **Nada de colores en `style={{ }}`** para texto o fondos de UI: usar clases, así el modo nocturno las traduce.
5. Si una clase nueva no está traducida, `darkModePalette.test.js` falla y dice cuál y en qué archivo: sumarla al grupo de su función en `dark-mode.css` (o a `KEEP` del test si debe quedar igual a propósito).
