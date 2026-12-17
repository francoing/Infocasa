import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import PlanPickerModal from "@/features/dashboard/components/PlanPickerModal";

const plans = [
  { id: 1, name: "Gratis", price: "0", property_limit: 3 },
  { id: 2, name: "Plan Fundador", price: "40000", property_limit: 200, featured_limit: 10 },
];

describe("PlanPickerModal", () => {
  it("muestra precio en ARS, beneficios, badge y el plan actual", () => {
    render(<PlanPickerModal plans={plans} userPlan={{ planId: 1 }} onChoose={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText("Elegí tu plan y potenciá tus publicaciones")).toBeInTheDocument();
    expect(screen.getByText("Hasta 200 propiedades")).toBeInTheDocument();
    expect(screen.getByText(/Incluye 10 destacadas/)).toBeInTheDocument();
    expect(screen.getByText(/40\.000/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plan actual" })).toBeDisabled();
    expect(screen.getAllByText(/Plan Fundador/).length).toBeGreaterThan(0);
  });

  it("elegir llama onChoose con el plan; X y Escape cierran", () => {
    const onChoose = vi.fn();
    const onClose = vi.fn();
    render(<PlanPickerModal plans={plans} userPlan={{ planId: 1 }} onChoose={onChoose} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: /Elegir plan/ }));
    expect(onChoose).toHaveBeenCalledWith(plans[1]);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
