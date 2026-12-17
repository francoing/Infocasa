import { describe, it, expect, vi, beforeEach } from "vitest";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/api/api", () => ({ api: { get } }));

import { getPropertiesByUser } from "@/hooks/useProperties";

const page = (ids, current, last) => ({
  data: ids.map((id) => ({ id, title: `Prop ${id}` })),
  meta: { current_page: current, last_page: last, total: 152 },
});

describe("getPropertiesByUser — tablero con más de 100 propiedades", () => {
  beforeEach(() => get.mockReset());

  it("recorre todas las páginas y devuelve todas las propiedades", async () => {
    const first = Array.from({ length: 100 }, (_, i) => i + 1);
    const second = Array.from({ length: 52 }, (_, i) => i + 101);
    get.mockImplementation(async (url) => (String(url).includes("&page=2") ? page(second, 2, 2) : page(first, 1, 2)));

    const result = await getPropertiesByUser(1, { status: "active" });

    expect(result).toHaveLength(152);
    expect(get).toHaveBeenCalledTimes(2);
    expect(get.mock.calls[0][0]).toContain("status=active");
    expect(get.mock.calls[0][0]).toContain("per_page=100");
    expect(get.mock.calls[0][0]).toContain("page=1");
    expect(get.mock.calls[1][0]).toContain("page=2");
  });

  it("una sola página (o respuesta sin meta) → una sola llamada", async () => {
    get.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }] });
    const result = await getPropertiesByUser(1);
    expect(result).toHaveLength(2);
    expect(get).toHaveBeenCalledTimes(1);
  });
});
