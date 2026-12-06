import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import Layout from "@/common/components/Layout";

function CurrentUrl() {
  const { pathname, search } = useLocation();
  return <div data-testid="current-url">{pathname + search}</div>;
}

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={["/noticias", path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Layout><CurrentUrl /></Layout>
    </MemoryRouter>,
  );
}

afterEach(() => vi.restoreAllMocks());

it.each([
  ["escritorio", "banner", 0, "/explore?operation=rent"],
  ["móvil", "banner", 1, "/search"],
  ["pie de página", "contentinfo", 0, "/search"],
])("el logotipo de %s lleva a la portada y vuelve arriba", (_, landmark, index, path) => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  renderAt(path);

  const link = within(screen.getByRole(landmark)).getAllByRole("link", { name: "Ir al inicio" })[index];
  expect(link).toHaveAttribute("href", "/");
  fireEvent.click(link);

  expect(screen.getByTestId("current-url").textContent).toBe("/");
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
});

it("el logotipo vuelve arriba aunque la portada ya esté abierta", () => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  renderAt("/");
  fireEvent.click(within(screen.getByRole("banner")).getAllByRole("link", { name: "Ir al inicio" })[0]);
  expect(scrollTo).toHaveBeenCalledTimes(1);
});
