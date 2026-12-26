import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readToken, refreshOnce, sessionCookies } from "@/lib/session";
import { inHours, token } from "./helpers";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("readToken", () => {
  it("reads role and expiry", () => {
    const exp = inHours(1);
    expect(readToken(token({ role: "center", exp }))).toEqual({
      role: "center",
      expiresAt: exp * 1000,
    });
  });

  it("refuses app users and broken tokens", () => {
    expect(readToken(token({ role: "user", exp: inHours(1) }))).toBeNull();
    expect(readToken("nonsense")).toBeNull();
    expect(readToken(undefined)).toBeNull();
  });

  it("treats a token without expiry as expired", () => {
    expect(readToken(token({ role: "admin" }))?.expiresAt).toBe(0);
  });
});

it("hides the session cookies from browser scripts", () => {
  const cookies = sessionCookies({ access_token: "a", refresh_token: "r" });
  expect(cookies.map(([name]) => name)).toEqual([
    "access_token",
    "refresh_token",
  ]);
  expect(cookies.every(([, , options]) => options.httpOnly)).toBe(true);
});

describe("refreshOnce", () => {
  const tokens = { access_token: "a2", refresh_token: "r2" };

  it("uses a single-use token once for simultaneous and late requests", async () => {
    fetchMock.mockImplementation(async () => Response.json(tokens));
    const both = await Promise.all([refreshOnce("r1"), refreshOnce("r1")]);
    expect(both).toEqual([
      { status: "ok", tokens },
      { status: "ok", tokens },
    ]);
    vi.advanceTimersByTime(59_000);
    await refreshOnce("r1");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(2_000);
    await refreshOnce("r1");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("tells a refused token from an outage and tries again after it", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    expect(await refreshOnce("old")).toEqual({ status: "rejected" });

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await refreshOnce("r3")).toEqual({ status: "unavailable" });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }));
    expect(await refreshOnce("r3")).toEqual({ status: "unavailable" });
    fetchMock.mockResolvedValueOnce(Response.json(tokens));
    expect((await refreshOnce("r3")).status).toBe("ok");
  });
});
