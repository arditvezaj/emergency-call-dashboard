import { describe, expect, it } from "vitest";
import {
  distanceKm,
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
