import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeroMedia } from "../useHeroMedia.js";

const wrapper = ({ children }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

// Exercise the real request() internals (not api.get itself) by mocking
// fetch, so this test proves no Authorization header is actually sent —
// the same scenario reported: a staff member logged in elsewhere in the
// same browser, viewing what should be the plain public page.
describe("useHeroMedia", () => {
  beforeEach(() => {
    localStorage.setItem("vo_token", "a-real-staff-token");
    global.fetch = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      json: () => Promise.resolve({ success: true, data: [{ id: "1", type: "IMAGE", url: "https://example.com/a.jpg", isActive: true }] }),
    });
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("never sends an Authorization header, even with a staff token in localStorage", async () => {
    const { result } = renderHook(() => useHeroMedia("home"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [, requestInit] = global.fetch.mock.calls[0];
    expect(requestInit.headers.Authorization).toBeUndefined();
  });

  it("does not fetch when no page key is given", () => {
    renderHook(() => useHeroMedia(undefined), { wrapper });
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
