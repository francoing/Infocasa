import { describe, it, expect, vi } from "vitest";
import {
  mapSeller, formatSellerPhone, normalizeSellerPhone, sellerFormError, openPendingWindow, redirectToWhatsApp,
} from "@/hooks/sellers.helpers";
import { mapLead } from "@/hooks/dashboardData.helpers";

describe("sellers.helpers", () => {
  it("mapea el vendedor del backend", () => {
    expect(mapSeller({ id: 1, name: "Lu", phone_area: "381", phone_number: "5123456", is_active: 1, leads_count: 3, is_next: true }))
      .toEqual({ id: 1, name: "Lu", phoneArea: "381", phoneNumber: "5123456", isActive: true, leadsCount: 3, isNext: true });
  });

  it("formatea el celular", () => {
    expect(formatSellerPhone({ phoneArea: "381", phoneNumber: "5123456" })).toBe("(381) 512-3456");
  });

  it("saca el 0 del área y el 15 del número", () => {
    expect(normalizeSellerPhone("0381", "15 512-3456")).toEqual({ phone_area: "381", phone_number: "5123456" });
    expect(normalizeSellerPhone("11", "1512345678")).toEqual({ phone_area: "11", phone_number: "12345678" });
  });

  it("valida nombre y 10 dígitos", () => {
    expect(sellerFormError({ name: "", phone_area: "381", phone_number: "5123456" })).toMatch(/nombre/);
    expect(sellerFormError({ name: "A", phone_area: "381", phone_number: "512345" })).toMatch(/10 dígitos/);
    expect(sellerFormError({ name: "A", phone_area: "381", phone_number: "5123456" })).toBeNull();
  });

  it("redirige la pestaña abierta a WhatsApp, o la cierra si no hay link", () => {
    const pending = { closed: false, location: { href: "" }, close: vi.fn() };
    expect(redirectToWhatsApp(pending, "https://wa.me/549381?text=x")).toBe(true);
    expect(pending.location.href).toBe("https://wa.me/549381?text=x");

    const empty = { close: vi.fn() };
    expect(redirectToWhatsApp(empty, null)).toBe(false);
    expect(empty.close).toHaveBeenCalled();
  });

  it("si el navegador bloqueó la pestaña, navega en la misma", () => {
    const win = { location: { href: "" } };
    expect(redirectToWhatsApp(null, "https://wa.me/1", win)).toBe(true);
    expect(win.location.href).toBe("https://wa.me/1");
  });

  it("openPendingWindow tolera navegadores que bloquean", () => {
    expect(openPendingWindow({ open: () => null })).toBeNull();
    expect(openPendingWindow({ open: () => { throw new Error("x"); } })).toBeNull();
  });

  it("mapLead expone el vendedor asignado", () => {
    expect(mapLead({ id: 1, status: "pending", seller: { id: 2, name: "Lu" } }).seller).toEqual({ id: 2, name: "Lu" });
    expect(mapLead({ id: 1, status: "pending" }).seller).toBeNull();
  });
});
