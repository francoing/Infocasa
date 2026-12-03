// Helpers puros de vendedores y de la redirección a WhatsApp (spec dashboard/sellers).

/** Normaliza un vendedor del backend. */
export const mapSeller = (s) => ({
  id: s.id,
  name: s.name,
  phoneArea: s.phone_area,
  phoneNumber: s.phone_number,
  isActive: Boolean(s.is_active),
  leadsCount: Number(s.leads_count ?? 0),
  isNext: Boolean(s.is_next),
});

/** "(381) 512-3456" para mostrar. */
export const formatSellerPhone = (s) => {
  const n = String(s?.phoneNumber ?? '');
  const pretty = n.length > 4 ? `${n.slice(0, n.length - 4)}-${n.slice(-4)}` : n;
  return `(${s?.phoneArea ?? ''}) ${pretty}`;
};

/** Limpia lo que escribe la inmobiliaria: área sin 0, número sin 15 (si sobra). */
export const normalizeSellerPhone = (area, number) => {
  const a = String(area ?? '').replace(/\D/g, '').replace(/^0+/, '');
  let n = String(number ?? '').replace(/\D/g, '');
  if (a.length + n.length === 12 && n.startsWith('15')) n = n.slice(2);
  return { phone_area: a, phone_number: n };
};

/** Error de validación local (o null): área + número = 10 dígitos. */
export const sellerFormError = ({ name, phone_area, phone_number }) => {
  if (!String(name ?? '').trim()) return 'Ingresá el nombre del vendedor.';
  if (!/^[1-9]\d{1,3}$/.test(phone_area)) return 'El código de área va sin 0 (ej. 381).';
  if (!/^\d{6,8}$/.test(phone_number) || phone_area.length + phone_number.length !== 10) {
    return 'El código de área y el número tienen que sumar 10 dígitos (sin 0 ni 15).';
  }
  return null;
};

/**
 * Abre una pestaña en blanco **dentro del click** (si se abre después de la respuesta
 * del servidor, el navegador la bloquea como popup). Devuelve la ventana o null.
 */
export const openPendingWindow = (win = globalThis.window) => {
  try {
    return win?.open?.('', '_blank') ?? null;
  } catch {
    return null;
  }
};

/**
 * Lleva la pestaña abierta a WhatsApp. Si no hay pestaña (bloqueada), navega en la
 * misma. Sin URL, cierra la pestaña vacía. Devuelve true si redirigió.
 */
export const redirectToWhatsApp = (pendingWin, url, win = globalThis.window) => {
  if (!url) {
    pendingWin?.close?.();
    return false;
  }
  if (pendingWin && !pendingWin.closed) {
    pendingWin.location.href = url;
  } else if (win) {
    win.location.href = url;
  }
  return true;
};
