import { describe, it, expect, beforeEach } from "vitest";
import { buildTrackPayload, getSessionSource, getTrackingIds, isTrackablePath } from "@/hooks/siteTracking.helpers";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("isTrackablePath", () => {
  it("cuenta las páginas públicas y deja afuera las privadas", () => {
    expect(isTrackablePath("/")).toBe(true);
    expect(isTrackablePath("/property/12")).toBe(true);
    expect(isTrackablePath("/guia/buscar")).toBe(true);
    expect(isTrackablePath("/dashboard")).toBe(false);
    expect(isTrackablePath("/dashboard/properties/create")).toBe(false);
    expect(isTrackablePath("/profile")).toBe(false);
    expect(isTrackablePath("/payment/success")).toBe(false);
    expect(isTrackablePath("")).toBe(false);
  });
});

describe("getTrackingIds", () => {
  it("mantiene el mismo visitante y la misma sesión entre llamadas", () => {
    const a = getTrackingIds();
    const b = getTrackingIds();
    expect(a.visitor_id).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(a).toEqual(b);
  });

  it("una sesión nueva conserva el visitante", () => {
    const a = getTrackingIds();
    sessionStorage.clear();
    const b = getTrackingIds();
    expect(b.visitor_id).toBe(a.visitor_id);
    expect(b.session_id).not.toBe(a.session_id);
  });
});

describe("getSessionSource", () => {
  it("toma referrer y UTM de la primera página y los repite en toda la sesión", () => {
    const first = getSessionSource("?utm_source=facebook&utm_medium=cpc&utm_campaign=lanzamiento", "https://l.facebook.com/");
    expect(first).toEqual({
      referrer: "https://l.facebook.com/",
      utm_source: "facebook",
      utm_medium: "cpc",
      utm_campaign: "lanzamiento",
    });
    expect(getSessionSource("", "")).toEqual(first);
  });

  it("sin referrer ni UTM queda vacío (directo)", () => {
    expect(getSessionSource("", "")).toEqual({});
  });
});

describe("buildTrackPayload", () => {
  it("arma el payload sin campos vacíos", () => {
    expect(
      buildTrackPayload({
        event: "contact_phone",
        pathname: "/property/7",
        propertyId: "7",
        ids: { visitor_id: "v", session_id: "s" },
        source: { utm_source: "qr" },
      })
    ).toEqual({ event: "contact_phone", path: "/property/7", property_id: 7, visitor_id: "v", session_id: "s", utm_source: "qr" });
  });
});
