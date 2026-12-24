"use client";

import { useEffect, useRef } from "react";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { SEVERITY_COLORS } from "@/lib/report-utils";
import type { Report } from "@/lib/types";

const TILES =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ??
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export default function ReportsMap({
  reports,
  onOpen,
}: {
  reports: Report[];
  onOpen: (id: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const latest = useRef({ reports, onOpen });
  const map = useRef<{ draw: () => void } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let instance: LeafletMap | undefined;

    // Leaflet needs `window`, so it cannot be imported on the server
    void import("leaflet").then(({ default: L }) => {
      if (cancelled || !container.current) return;
      instance = L.map(container.current).setView([42.6, 20.9], 8);
      L.tileLayer(TILES, {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(instance);
      const layer: LayerGroup = L.layerGroup().addTo(instance);
      let fitted = false;

      const draw = () => {
        const { reports } = latest.current;
        layer.clearLayers();
        for (const report of reports) {
          const color = SEVERITY_COLORS[report.severity ?? "medium"];
          const at: [number, number] = [
            Number(report.latitude),
            Number(report.longitude),
          ];
          if (report.locationAccuracy) {
            L.circle(at, {
              radius: Number(report.locationAccuracy),
              color,
              weight: 1,
              fillOpacity: 0.1,
              interactive: false,
            }).addTo(layer);
          }
          L.circleMarker(at, {
            radius: report.severity === "critical" ? 12 : 9,
            color: "white",
            weight: 2,
            fillColor: color,
            fillOpacity: 1,
          })
            .bindTooltip(label(report))
            .on("click", () => latest.current.onOpen(report.id))
            .addTo(layer);
        }
        // Only once: do not move the map while somebody is using it
        if (!fitted && reports.length > 0) {
          fitted = true;
          instance?.fitBounds(
            L.latLngBounds(
              reports.map((r) => [Number(r.latitude), Number(r.longitude)]),
            ),
            { padding: [50, 50], maxZoom: 14 },
          );
        }
      };
      map.current = { draw };
      draw();
    });

    return () => {
      cancelled = true;
      map.current = null;
      instance?.remove();
    };
  }, []);

  useEffect(() => {
    latest.current = { reports, onOpen };
    map.current?.draw();
  }, [reports, onOpen]);

  return (
    <div
      ref={container}
      role="region"
      aria-label="Map of open reports"
      className="isolate h-[65vh] w-full rounded-xl border border-border"
    />
  );
}

/** Built as a node, not an HTML string: addresses come from users. */
function label(report: Report) {
  const element = document.createElement("span");
  element.textContent = [
    report.emergencyType,
    report.severity,
    report.status,
    report.locationAddress,
  ]
    .filter(Boolean)
    .join(" · ");
  return element;
}
