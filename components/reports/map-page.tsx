import { api } from "@/lib/api";
import type { Paginated, Report, Role } from "@/lib/types";
import { MapView } from "./map-view";

const LIMIT = 100;

export async function MapPage({ role }: { role: Role }) {
  const results = await Promise.all(
    ["Active", "In Progress"].map((status) =>
      api.get<Paginated<Report>>(
        `/reports?${new URLSearchParams({ status, limit: String(LIMIT) })}`,
      ),
    ),
  );
  const truncated = results.some(({ total }) => total > LIMIT);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Map
        </h1>
        <p className="text-muted-foreground">
          {truncated
            ? `The newest ${LIMIT} active and ${LIMIT} in-progress reports`
            : "Open reports, updated live"}
        </p>
      </div>
      <MapView reports={results.flatMap(({ data }) => data)} role={role} />
    </div>
  );
}
