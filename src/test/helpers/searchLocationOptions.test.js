import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { departmentOption, deriveLocationOptions } from "@/features/search/search.helpers";
import { filterValidationError } from "@/features/search/components/searchFilterGroups";

const read = (file) => JSON.parse(readFileSync(`public/geo/noa/${file}.json`, "utf8"));
const { provinces } = read("manifest");
const departments = provinces.flatMap(({ id }) => read(`${id}-places`).filter(({ kind }) => kind === "department"));

describe("catálogo oficial en los filtros", () => {
  it("ofrece seis provincias y los 117 departamentos incluso sin avisos", () => {
    const options = deriveLocationOptions([], "", { provinces, departments });
    expect(options.provinces).toEqual(["Catamarca", "Jujuy", "La Rioja", "Salta", "Santiago del Estero", "Tucumán"]);
    expect(options.departments).toHaveLength(117);
    expect(options.departments.filter(({ name }) => name === "Capital").length).toBeGreaterThan(1);
  });

  it("acota departamentos por provincia y conserva nombres históricos del inventario", () => {
    const locations = [{ province: "Tucuman", department: "Cruz Alta" },
      { province: "Tucumán", department: "Nombre histórico" }];
    const options = deriveLocationOptions(locations, "Tucumán", { provinces, departments });
    expect(options.departments).toHaveLength(18);
    expect(departmentOption(options.departments, "Cruz Alta", "Tucuman").province).toBe("Tucumán");
    expect(departmentOption(options.departments, "Nombre histórico", "Tucumán")).toBeDefined();
    expect(departmentOption(options.departments, "Capital", "Salta")).toBeUndefined();
  });

  it("acepta precio con centavos y evita enviar cantidades fraccionarias o negativas", () => {
    expect(filterValidationError({ minPrice: "100.50", maxPrice: "101.75" })).toBe("");
    expect(filterValidationError({ roomsMax: "1.5" })).toMatch(/enteros/);
    expect(filterValidationError({ minPrice: "-1" })).toMatch(/precio/);
  });
});
