import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import VersionesPage from "@/features/legal/pages/VersionesPage";
import { VERSIONS, CURRENT_VERSION, formatVersionDate } from "@/data/versions";
import pkg from "../../../package.json";

const toNumbers = (version) => version.split(".").map(Number);

describe("VersionesPage — historial de versiones", () => {
  it("la versión actual es la primera de la lista y coincide con package.json", () => {
    expect(CURRENT_VERSION).toBe(VERSIONS[0].version);
    const [major, minor] = toNumbers(pkg.version);
    expect(`${major}.${minor}`).toBe(CURRENT_VERSION);
  });

  it("las versiones van de la más reciente a la más vieja, sin repetirse", () => {
    const numbers = VERSIONS.map((release) => toNumbers(release.version));
    for (let i = 1; i < numbers.length; i++) {
      const [prevMajor, prevMinor] = numbers[i - 1];
      const [major, minor] = numbers[i];
      expect(prevMajor * 1000 + prevMinor).toBeGreaterThan(major * 1000 + minor);
      expect(VERSIONS[i - 1].date >= VERSIONS[i].date).toBe(true);
    }
    expect(VERSIONS[VERSIONS.length - 1].version).toBe("1.0");
  });

  it("cada versión tiene fecha ISO, título y al menos una novedad", () => {
    for (const release of VERSIONS) {
      expect(release.version).toMatch(/^\d+\.\d+$/);
      expect(release.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(release.title).toBeTruthy();
      expect(release.highlights.length).toBeGreaterThan(0);
    }
  });

  it("muestra cada versión con su fecha y marca la primera como actual", () => {
    render(<VersionesPage />);
    for (const release of VERSIONS) {
      expect(screen.getByRole("heading", { name: `Versión ${release.version}` })).toBeInTheDocument();
    }
    expect(screen.getByText("Actual")).toBeInTheDocument();
    expect(screen.getAllByText(new RegExp(formatVersionDate(VERSIONS[0].date))).length).toBeGreaterThan(0);
  });

  it("formatea la fecha sin corrimiento de zona horaria", () => {
    expect(formatVersionDate("2026-11-17")).toBe("17/11/2026");
  });
});
