import { describe, it, expect } from "vitest";
import { buildProperty, buildMapMarker } from "@/hooks/property.mappers";
import { buildPopupHtml } from "@/features/home/components/provinceMap.helpers";

// Item tal como lo devuelve GET /properties/map (payload liviano, sin images[]).
const mapItem = (overrides = {}) => ({
  id: 12,
  title: "Casa en Yerba Buena",
  operation: "sale",
  property_type: "Casa",
  price: { amount: "120000.00", currency: "USD" },
  coordinates: { lat: -26.82, lng: -65.21, exact: true },
  image_url: "https://api.infocasa.com.ar/storage/properties/abc.jpg",
  ...overrides,
});

// La foto genérica que usa toda la app cuando una propiedad no tiene imágenes.
const FALLBACK = buildProperty({}).imageUrl;

describe("punto público de la ficha", () => {
  const location = { latitude: -26.82, longitude: -65.21 };

  it("muestra el centro aunque el detalle autorizado incluya las coordenadas privadas", () => {
    const property = buildProperty({ show_exact_address: false, location, coordinates: { latitude: -26.84, longitude: -65.23 } });
    expect(property.publicPoint).toEqual({ ...location, exact: false });
    expect(property.latitude).toBe(-26.84);
  });

  it("conserva el cero y evita mezclar dos pares incompletos", () => {
    const map = coordinates => buildProperty({ show_exact_address: true, coordinates, location: { latitude: null, longitude: 2 } });
    expect(map({ latitude: 0, longitude: 1 }).publicPoint).toEqual({ latitude: 0, longitude: 1, exact: true });
    expect(map({ latitude: 1, longitude: null }).publicPoint).toBeNull();
    expect(map({ latitude: 95, longitude: 1 }).publicPoint).toBeNull();
  });
});

describe("buildMapMarker — miniatura del mapa (image_url)", () => {
  it("usa image_url del backend como imageUrl", () => {
    expect(buildMapMarker(mapItem()).imageUrl).toBe(
      "https://api.infocasa.com.ar/storage/properties/abc.jpg"
    );
  });

  it("sin foto (image_url null) cae a la imagen genérica, como las cards", () => {
    expect(buildMapMarker(mapItem({ image_url: null })).imageUrl).toBe(FALLBACK);
  });

  it("si el backend aún no manda image_url (deploy desfasado), mantiene la genérica", () => {
    const { image_url: _omit, ...legacy } = mapItem();
    expect(buildMapMarker(legacy).imageUrl).toBe(FALLBACK);
  });

  it("conserva coordenadas y precisión del pin", () => {
    const marker = buildMapMarker(mapItem({ coordinates: { lat: -26.8, lng: -65.2, exact: false } }));
    expect(marker.latitude).toBe(-26.8);
    expect(marker.longitude).toBe(-65.2);
    expect(marker.coordinatesExact).toBe(false);
  });

  it("el popup del mapa muestra la miniatura real, no la genérica", () => {
    const html = buildPopupHtml(buildMapMarker(mapItem()), true);
    expect(html).toContain('src="https://api.infocasa.com.ar/storage/properties/abc.jpg"');
    expect(html).not.toContain(FALLBACK);
  });
});

describe("buildProperty — visibilidad (spec backend featured_and_archive)", () => {
  it("mapea nivel, destacado y archivo", () => {
    const p = buildProperty({
      publication_type: "premium",
      is_featured: true,
      infocoins_count: 4,
      status: "archived",
      archived_at: "2026-11-20T00:00:00.000Z",
      archive_deletes_at: "2026-12-20T00:00:00.000Z",
    });
    expect(p.publicationType).toBe("premium");
    expect(p.isFeatured).toBe(true);
    expect(p.infocoinsCount).toBe(4);
    expect(p.archiveDeletesAt).toBe("2026-12-20T00:00:00.000Z");
  });

  it("por defecto es común y sin destacar", () => {
    const p = buildProperty({});
    expect(p.publicationType).toBe("basic");
    expect(p.isFeatured).toBe(false);
    expect(p.archivedAt).toBeNull();
  });
});

describe("buildProperty — plano (floor_plan_url)", () => {
  it("expone floorPlanUrl desde floor_plan_url", () => {
    expect(buildProperty({ floor_plan_url: "https://x/plano.webp" }).floorPlanUrl).toBe("https://x/plano.webp");
  });

  it("sin plano queda null", () => {
    expect(buildProperty({}).floorPlanUrl).toBeNull();
  });
});
