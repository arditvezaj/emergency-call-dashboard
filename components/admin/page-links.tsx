import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PageLinks({ page, pages }: { page: number; pages: number }) {
  if (pages <= 1) return null;
  return (
    <nav className="flex items-center justify-end gap-2 text-sm">
      {page > 1 && (
        <Button variant="outline" size="sm" asChild>
          <Link href={`?page=${page - 1}`}>Previous</Link>
        </Button>
      )}
      Page {page} of {pages}
      {page < pages && (
        <Button variant="outline" size="sm" asChild>
          <Link href={`?page=${page + 1}`}>Next</Link>
        </Button>
      )}
    </nav>
  );
}
