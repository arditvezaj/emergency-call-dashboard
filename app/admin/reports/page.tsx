import {
  ReportsPage,
  type SearchParams,
} from "@/components/reports/reports-page";

export default function AdminReportsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return <ReportsPage role="admin" searchParams={searchParams} />;
}
