import React from "react";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import CardImageCarousel from "@/common/components/CardImageCarousel";
import { cardImageUrls, stepIndex } from "@/lib/cardImages";
import { buildPopupHtml, showPopupPhoto } from "@/features/home/components/provinceMap.helpers";

describe("cardImageUrls", () => {
  it("portada primero, sin repetidas, y cae a la imagen principal", () => {
    const property = { images: [{ url: "a" }, { url: "b", is_cover: true }, { url: "a" }, { url: null }] };
    expect(cardImageUrls(property)).toEqual(["b", "a"]);
    expect(cardImageUrls({ imageUrl: "x" })).toEqual(["x"]);
    expect(cardImageUrls({ imageUrls: ["m1", "m2"], imageUrl: "m1" })).toEqual(["m1", "m2"]);
    expect(cardImageUrls(null)).toEqual([]);
  });

  it("stepIndex da la vuelta en los dos sentidos", () => {
    expect(stepIndex(2, 1, 3)).toBe(0);
    expect(stepIndex(0, -1, 3)).toBe(2);
    expect(stepIndex(0, 1, 0)).toBe(0);
  });
});

describe("CardImageCarousel", () => {
  it("las flechas pasan las fotos sin navegar (la tarjeta es un link)", () => {
    render(
      <MemoryRouter>
        <a href="/property/1">
          <CardImageCarousel images={["1.jpg", "2.jpg", "3.jpg"]} alt="Casa" />
        </a>
      </MemoryRouter>
    );
    const img = () => screen.getByRole("img", { name: "Casa" });
    expect(img()).toHaveAttribute("src", "1.jpg");
    const next = screen.getByRole("button", { name: "Foto siguiente" });
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => next.dispatchEvent(click));
    expect(click.defaultPrevented).toBe(true);
    expect(img()).toHaveAttribute("src", "2.jpg");
    act(() => screen.getByRole("button", { name: "Foto anterior" }).click());
    act(() => screen.getByRole("button", { name: "Foto anterior" }).click());
    expect(img()).toHaveAttribute("src", "3.jpg");
    expect(screen.getByText("Foto 3 de 3")).toBeInTheDocument();
  });

  it("con una sola foto no muestra flechas", () => {
    render(<CardImageCarousel images={["1.jpg"]} alt="Casa" />);
    expect(screen.queryByRole("button", { name: "Foto siguiente" })).toBeNull();
  });
});

describe("popup del mapa", () => {
  const property = { id: 7, title: 'Casa <b>"linda"</b>', price: 100, priceCurrency: "USD", imageUrls: ["p1.jpg", "p2.jpg"] };

  it("escapa el título y trae flechas cuando hay varias fotos", () => {
    const html = buildPopupHtml(property, true);
    expect(html).not.toContain("<b>");
    expect(html).toContain("Foto siguiente");
    expect(html).toContain("1/2");
  });

  it("showPopupPhoto cambia la foto y el contador", () => {
    document.body.innerHTML = buildPopupHtml(property, true);
    const next = document.querySelector(".custom-popup-arrow--next");
    showPopupPhoto(new Event("click"), next, 1);
    expect(document.querySelector(".custom-popup-img img").getAttribute("src")).toBe("p2.jpg");
    expect(document.querySelector(".custom-popup-count").textContent).toBe("2/2");
    showPopupPhoto(null, next, 1);
    expect(document.querySelector(".custom-popup-img img").getAttribute("src")).toBe("p1.jpg");
  });

  it("con una sola foto, sin flechas", () => {
    expect(buildPopupHtml({ ...property, imageUrls: ["p1.jpg"] }, false)).not.toContain("custom-popup-arrow");
  });
});
