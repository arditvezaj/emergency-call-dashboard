import { afterEach, describe, expect, it, vi } from "vitest";
import { DemoError, demoRequest, demoTokens } from "@/lib/demo";
import type { Paginated, Report, ReportDetails } from "@/lib/types";

const list = (token: string, query = "") =>
  demoRequest<Paginated<Report>>("GET", `/reports?limit=100${query}`, { token });

describe("demo data", () => {
  afterEach(() => vi.useRealTimers());

  it("brings in one emergency after 20 seconds, on any server", () => {
    vi.useFakeTimers();
    const { access_token: token } = demoTokens("center");
    const before = list(token).total;
    vi.advanceTimersByTime(21_000);
    expect(list(token).total).toBe(before + 1);
    expect(demoRequest("GET", "/reports/report-live", { token })).toMatchObject({
      data: { status: "Active", centerId: "center-fire" },
    });
    expect(list(token).total).toBe(before + 1);
  });

  it("needs a session", () => {
    expect(() => demoRequest("GET", "/reports")).toThrow(DemoError);
  });

  it("shows a center only its own reports", () => {
    const { access_token: token } = demoTokens("center");
    const { data } = list(token);
    expect(data.length).toBeGreaterThan(0);
    expect(new Set(data.map((report) => report.centerId))).toEqual(new Set(["center-fire"]));
    expect(() => demoRequest("GET", "/admin/stats", { token })).toThrow("Only administrators");
  });

  it("keeps the changes of one visitor away from others", () => {
    const [a, b] = [demoTokens("admin").access_token, demoTokens("admin").access_token];
    demoRequest("PATCH", "/reports/report-2/assign", { token: a, body: { centerId: "center-police" } });
    demoRequest("PATCH", "/reports/report-2", { token: a, body: { status: "In Progress", note: "On the way" } });
    const read = (token: string) =>
      demoRequest<{ data: ReportDetails }>("GET", "/reports/report-2", { token }).data;
    expect(read(a)).toMatchObject({ status: "In Progress", centerId: "center-police", note: "On the way" });
    expect(read(a).timeline).toHaveLength(3);
    expect(read(b)).toMatchObject({ status: "Active", centerId: null });
  });
});
