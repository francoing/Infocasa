import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import EmailForm from "@/features/profile/components/EmailForm";

describe("EmailForm", () => {
  it("muestra el correo y su estado; cambiar envía correo + contraseña y cierra", async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    const { container } = render(
      <EmailForm user={{ email: "yo@example.com", email_verified_at: "2026-01-01" }} onSubmit={onSubmit} />
    );
    expect(screen.getByTestId("current-email")).toHaveTextContent("yo@example.com");
    expect(screen.getByText("Verificado")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cambiar correo" }));
    fireEvent.change(screen.getByLabelText("Nuevo correo"), { target: { value: "nuevo@example.com" } });
    fireEvent.change(container.querySelector('input[type="password"]'), { target: { value: "secreta123" } });
    fireEvent.click(screen.getByRole("button", { name: /Guardar correo/ }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: "nuevo@example.com", current_password: "secreta123" }));
    await waitFor(() => expect(screen.queryByLabelText("Nuevo correo")).not.toBeInTheDocument());
  });

  it("correo sin confirmar → aviso y reenviar enlace", () => {
    const onResend = vi.fn();
    render(<EmailForm user={{ email: "yo@example.com", email_verified_at: null }} onSubmit={vi.fn()} onResend={onResend} />);
    expect(screen.getByText("Pendiente de confirmación")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reenviar enlace" }));
    expect(onResend).toHaveBeenCalled();
  });
});
