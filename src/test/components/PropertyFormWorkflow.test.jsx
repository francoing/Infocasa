import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PropertyForm from "@/features/property/components/PropertyForm";
import { propertySaveMessage, submitNewProperty } from "@/features/property/propertyCreate.helpers";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { featured_balance: 2, infocoins_balance: 3 } }),
}));

vi.mock("@/hooks/usePropertyFormRefs", () => ({
  usePropertyFormRefs: () => ({
    loadingRefs: false, propertyTypes: [{ id: 1, name: "Casa" }], availableFeatures: [],
    locations: [
      { id: 1, province: "Tucumán", department: "Capital", city: "San Miguel de Tucumán", neighborhood: "Centro", latitude: -26.82, longitude: -65.21 },
      { id: 2, province: "Tucumán", department: "Capital", city: "San Miguel de Tucumán", neighborhood: "NORTE", latitude: -26.80, longitude: -65.21 },
      { id: 3, province: "Tucumán", department: "Capital", city: "Otra ciudad", neighborhood: "Norte", latitude: -26.78, longitude: -65.21 },
      { id: 4, province: "Tucumán", department: "Capital", city: "San Miguel de Tucumán", neighborhood: "Parque Sur", latitude: -26.84, longitude: -65.21 },
      { id: 5, province: "Santiago del Estero", department: "Capital", city: "Santiago del Estero", neighborhood: "Barrio Sur", latitude: -27.78, longitude: -64.26 },
    ],
  }),
}));

vi.mock("@/features/property/components/MapLocationSelector", () => ({
  default: ({ onChange, onAddressChange, address, inputProps }) => <>
    <input {...inputProps} value={address} onChange={(e) => onAddressChange(e.target.value)} />
    <button type="button" onClick={() => onChange({ latitude: -26.82, longitude: -65.21 })}>Marcar pin</button>
  </>,
}));

vi.mock("@/hooks/useDepartmentShapes", () => ({ useDepartmentShapes: () => null }));
vi.mock("@/hooks/useGoogleLocationCheck", () => ({ useGoogleLocationCheck: () => ({ mutate: () => {} }) }));

afterEach(cleanup);

function showPropertyForm() {
  const onSubmit = vi.fn();
  const { container } = render(<PropertyForm onSubmit={onSubmit} onCancel={() => {}} />);
  const field = screen.getByLabelText(/Barrio \/ Ciudad/);
  const locationSelects = field.closest("section").querySelectorAll("select");
  fireEvent.change(locationSelects[0], { target: { value: "Tucumán" } });
  fireEvent.change(locationSelects[1], { target: { value: "Capital" } });
  fireEvent.change(container.querySelector("[name='address']"), { target: { value: "Av. QA 100" } });
  fireEvent.click(screen.getByRole("button", { name: "Marcar pin" }));
  fireEvent.click(screen.getByRole("button", { name: "El pin está bien" }));
  return { onSubmit, field, submit: () => fireEvent.submit(container.querySelector("form")) };
}

describe("ubicación del aviso", () => {
  it("no reemplaza por el pin un barrio ambiguo; guarda la selección explícita y conserva las coordenadas", () => {
    const { onSubmit, field, submit } = showPropertyForm();
    fireEvent.change(field, { target: { value: "Barrio Norte" } });
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent("más de una coincidencia");
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(field, { target: { value: "NORTE · San Miguel de Tucumán" } });
    submit();
    const [payload] = onSubmit.mock.calls[0];
    expect(payload.get("location_id")).toBe("2");
    expect(payload.get("latitude")).toBe("-26.82");
  });

  it("no acepta un barrio de otra provincia ni confunde Sur con Parque Sur", () => {
    const { onSubmit, field, submit } = showPropertyForm();
    fireEvent.change(field, { target: { value: "Barrio Sur" } });
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent("No encontramos ese barrio o ciudad");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("conserva el pin como opción si no se escribe un barrio", () => {
    const { onSubmit, submit } = showPropertyForm();
    submit();
    expect(onSubmit.mock.calls[0][0].get("location_id")).toBe("1");
  });
});

describe("publicación durante el alta", () => {
  function setup(status, operation) {
    const formData = new FormData();
    formData.set("operation", operation);
    formData.set("publication_type", "featured");
    formData.set("infocoins_amount", "2");
    return {
      formData, imageFiles: [new File(["photo"], "qa.jpg")], videoFiles: [],
      create: vi.fn().mockResolvedValue({ data: { id: 22, status } }),
      upload: vi.fn().mockResolvedValue([]),
      uploadVideos: vi.fn().mockResolvedValue(0),
    };
  }

  it("envía destacado e InfoMonedas en el mismo alta y sube las fotos", async () => {
    const args = setup("published", "sale");
    const result = await submitNewProperty(args);
    expect(args.create).toHaveBeenCalledTimes(1);
    expect(args.formData.get("publication_type")).toBe("featured");
    expect(args.formData.get("infocoins_amount")).toBe("2");
    expect(args.upload).toHaveBeenCalledWith(22, args.imageFiles);
    expect(propertySaveMessage(result)).toBe("Propiedad publicada correctamente.");
  });

  it("avisa que el temporario está pendiente y no activa promoción antes de la aprobación", async () => {
    const args = setup("pending_approval", "temporary_rent");
    const result = await submitNewProperty(args);
    expect(args.formData.get("publication_type")).toBe("basic");
    expect(args.formData.get("infocoins_amount")).toBe("0");
    expect(args.upload).toHaveBeenCalled();
    expect(propertySaveMessage(result)).toMatch(/pendiente de aprobación/);
  });

  it("distingue el aviso creado de fallas posteriores y no vuelve a crearlo", async () => {
    const args = setup("published", "sale");
    args.videoFiles = [new File(["v"], "qa.mp4")];
    args.upload.mockRejectedValue(new Error("falló la foto"));
    args.uploadVideos.mockResolvedValue(1);
    const result = await submitNewProperty(args);
    expect(args.create).toHaveBeenCalledTimes(1);
    expect(propertySaveMessage(result)).toMatch(/publicada.*fotos.*videos/);
  });
});
