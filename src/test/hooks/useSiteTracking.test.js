import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderHook, act } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { useContactTracking, useSiteTracking } from "@/hooks/useSiteTracking";
import { useAuthStore } from "@/store/useAuthStore";

const { post } = vi.hoisted(() => ({ post: vi.fn(() => Promise.resolve({})) }));
vi.mock("@/api/api", () => ({ api: { post, get: vi.fn() } }));

const wrapperAt = (path) => ({ children }) => React.createElement(MemoryRouter, { initialEntries: [path] }, children);

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  useAuthStore.setState({ isAdmin: false });
});

describe("useSiteTracking", () => {
  it("registra una vista por cada página pública", () => {
    const { result } = renderHook(
      () => {
        useSiteTracking();
        return useNavigate();
      },
      { wrapper: wrapperAt("/search?utm_source=qr") }
    );
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("/track", expect.objectContaining({ event: "page_view", path: "/search", utm_source: "qr" }));

    act(() => result.current("/property/5"));
    expect(post).toHaveBeenCalledTimes(2);
    expect(post).toHaveBeenLastCalledWith("/track", expect.objectContaining({ path: "/property/5", utm_source: "qr" }));

    act(() => result.current("/dashboard"));
    expect(post).toHaveBeenCalledTimes(2);
  });

  it("no cuenta a los admins", () => {
    useAuthStore.setState({ isAdmin: true });
    renderHook(() => useSiteTracking(), { wrapper: wrapperAt("/") });
    expect(post).not.toHaveBeenCalled();
  });
});

describe("useContactTracking", () => {
  it("registra el clic de teléfono con la propiedad", () => {
    const { result } = renderHook(() => useContactTracking(), { wrapper: wrapperAt("/property/9") });
    act(() => result.current("phone", "9"));
    expect(post).toHaveBeenCalledWith("/track", expect.objectContaining({ event: "contact_phone", property_id: 9, path: "/property/9" }));
  });

  it("sin propiedad no registra nada", () => {
    const { result } = renderHook(() => useContactTracking(), { wrapper: wrapperAt("/") });
    act(() => result.current("whatsapp", undefined));
    expect(post).not.toHaveBeenCalled();
  });
});
