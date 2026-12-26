import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";
import { inHours, token } from "./helpers";

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const visit = (path: string, cookies: Record<string, string> = {}) =>
  proxy(
    new NextRequest(`http://localhost${path}`, {
      headers: {
        cookie: Object.entries(cookies)
          .map((pair) => pair.join("="))
          .join("; "),
      },
    }),
  );
const target = (response: Response) =>
  new URL(response.headers.get("location") ?? "http://localhost/none").pathname;

const admin = token({ role: "admin", exp: inHours(100) });
const center = token({ role: "center", exp: inHours(100) });

describe("proxy", () => {
  it("sends visitors without a session to the login page", async () => {
    expect(target(await visit("/admin/reports"))).toBe("/login");
    expect((await visit("/api/live")).status).toBe(401);
    expect((await visit("/privacy-policy")).status).toBe(200);
  });

  it("does not accept an expired session or an app user", async () => {
    const expired = token({ role: "admin", exp: inHours(-1) });
    expect(target(await visit("/admin", { access_token: expired }))).toBe(
      "/login",
    );
    const user = token({ role: "user", exp: inHours(100) });
    expect(target(await visit("/admin", { access_token: user }))).toBe(
      "/login",
    );
  });

  it("keeps each role in its own area", async () => {
    expect(target(await visit("/admin/users", { access_token: center }))).toBe(
      "/center",
    );
    expect(target(await visit("/center", { access_token: admin }))).toBe(
      "/admin",
    );
    expect(target(await visit("/login", { access_token: center }))).toBe(
      "/center",
    );
    expect(
      (await visit("/center/reports", { access_token: center })).status,
    ).toBe(200);
  });

  it("refreshes a session that ends soon and stores the new tokens", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ access_token: center, refresh_token: "r-new" }),
    );
    const response = await visit("/center", {
      access_token: token({ role: "center", exp: inHours(1) }),
      refresh_token: "r-soon",
    });
    expect(response.status).toBe(200);
    expect(response.cookies.get("access_token")?.value).toBe(center);
    expect(response.cookies.get("refresh_token")?.value).toBe("r-new");
  });

  it("keeps the current session when the API cannot refresh it", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    const response = await visit("/center", {
      access_token: token({ role: "center", exp: inHours(1) }),
      refresh_token: "r-outage",
    });
    expect(response.status).toBe(200);
  });
});
