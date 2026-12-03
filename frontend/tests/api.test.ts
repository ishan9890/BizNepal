import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch, extractMessage } from "@/lib/api";

afterEach(() => {
  vi.unstubAllGlobals();
});

function json(status: number, body: unknown = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("extractMessage", () => {
  it("returns a plain string detail", () => {
    expect(extractMessage({ detail: "email already registered" }, 409)).toBe(
      "email already registered",
    );
  });
  it("returns the first validation message from a list", () => {
    const body = { detail: [{ msg: "String should have at least 10 characters" }] };
    expect(extractMessage(body, 422)).toBe("String should have at least 10 characters");
  });
  it("falls back to a generic message", () => {
    expect(extractMessage(null, 500)).toBe("Request failed (500)");
    expect(extractMessage({ other: 1 }, 400)).toBe("Request failed (400)");
  });
});

describe("apiFetch session refresh", () => {
  it("refreshes once on a 401 and retries the original request", async () => {
    let meCalls = 0;
    const fetchMock = vi.fn(async (url: string) => {
      if (url === "/api/v1/auth/refresh") return json(200);
      meCalls += 1;
      return meCalls === 1 ? json(401, { detail: "not authenticated" }) : json(200, { id: "1" });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiFetch("/me")).resolves.toEqual({ id: "1" });
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/v1/me",
      "/api/v1/auth/refresh",
      "/api/v1/me",
    ]);
  });

  it("does not try to refresh when logging in fails", async () => {
    const fetchMock = vi.fn(async () => json(401, { detail: "invalid email or password" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiFetch("/auth/login", { method: "POST", body: {} })).rejects.toBeInstanceOf(ApiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives up with the 401 when the refresh itself fails", async () => {
    const fetchMock = vi.fn(async () => json(401, { detail: "not authenticated" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiFetch("/me")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(2); // the request, then one refresh attempt
  });

  it("shares one refresh between simultaneous requests", async () => {
    const counts = { refresh: 0, me: 0 };
    const fetchMock = vi.fn(async (url: string) => {
      if (url === "/api/v1/auth/refresh") {
        counts.refresh += 1;
        await new Promise((resolve) => setTimeout(resolve, 20));
        return json(200);
      }
      counts.me += 1;
      return counts.me <= 2 ? json(401) : json(200, { ok: true });
    });
    vi.stubGlobal("fetch", fetchMock);

    await Promise.all([apiFetch("/me"), apiFetch("/me")]);
    expect(counts.refresh).toBe(1); // refresh tokens are single-use, so this matters
  });
});