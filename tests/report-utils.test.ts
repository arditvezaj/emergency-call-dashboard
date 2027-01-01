import { describe, expect, it } from "vitest";
import {
  byUrgency,
  distanceKm,
  formatElapsed,
  hasLocation,
  isOpen,
  mapsUrl,
  typeIcon,
} from "@/lib/report-utils";

describe("report-utils", () => {
  it("treats only active and in-progress reports as open", () => {
    expect(isOpen({ status: "Active" })).toBe(true);
    expect(isOpen({ status: "In Progress" })).toBe(true);
    expect(isOpen({ status: "Resolved" })).toBe(false);
    expect(isOpen({ status: "Cancelled" })).toBe(false);
  });

  it("treats 0,0 as an unknown location, but not a single 0", () => {
    expect(hasLocation({ latitude: 0, longitude: 0 })).toBe(false);
    expect(hasLocation({ latitude: 0, longitude: 21.1 })).toBe(true);
    expect(hasLocation({ latitude: 42.6, longitude: 21.1 })).toBe(true);
  });

  it("puts the report that needs help first at the top", () => {
    const report = (
      status: "Active" | "In Progress",
      severity: "critical" | "low" | undefined,
      hour: number,
    ) => ({ status, severity, createdAt: `2027-01-01T0${hour}:00:00.000Z` });
    const handled = report("In Progress", "critical", 1);
    const unknown = report("Active", undefined, 2);
    const low = report("Active", "low", 1);
    const newer = report("Active", "critical", 5);
    const older = report("Active", "critical", 4);
    expect([handled, low, newer, unknown, older].sort(byUrgency)).toEqual([
      older,
      newer,
      unknown,
      low,
      handled,
    ]);
  });

  it("shortens waiting times", () => {
    const minute = 60_000;
    expect(formatElapsed(-5 * minute)).toBe("now");
    expect(formatElapsed(59_999)).toBe("now");
    expect(formatElapsed(34 * minute)).toBe("34 min");
    expect(formatElapsed(120 * minute)).toBe("2 h");
    expect(formatElapsed(125 * minute)).toBe("2 h 5 min");
    expect(formatElapsed(24 * 60 * minute)).toBe("1 day");
    expect(formatElapsed(60 * 60 * minute)).toBe("2 days");
  });

  it("measures distances", () => {
    const pristina = { latitude: 42.6629, longitude: 21.1655 };
    const prizren = { latitude: 42.2139, longitude: 20.7397 };
    expect(distanceKm(pristina, pristina)).toBe(0);
    expect(distanceKm(pristina, prizren)).toBeGreaterThan(59);
    expect(distanceKm(pristina, prizren)).toBeLessThan(62);
  });

  it("links to the exact point", () => {
    expect(mapsUrl({ latitude: 42.5, longitude: -21.5 })).toBe(
      "https://www.google.com/maps?q=42.5,-21.5",
    );
  });

  it("finds an icon whatever the spelling, and always has one", () => {
    expect(typeIcon(" FIRE ")).toBe(typeIcon("Fire"));
    expect(typeIcon("Fire")).not.toBe(typeIcon("Other"));
    expect(typeIcon(null)).toBe(typeIcon("something new"));
  });
});
