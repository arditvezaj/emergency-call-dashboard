import {
  ReportsPage,
  type SearchParams,
} from "@/components/reports/reports-page";

export default function CenterReportsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return <ReportsPage role="center" searchParams={searchParams} />;
}
