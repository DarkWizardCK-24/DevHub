import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

/** "21–40 of 57" with previous/next. Renders nothing when everything fits on one page. */
export function Pagination({ offset, pageSize, total, onChange }: { offset: number; pageSize: number; total: number; onChange: (offset: number) => void }) {
  if (total <= pageSize) return null;
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-muted">
      <span>
        {offset + 1}–{Math.min(offset + pageSize, total)} of {total}
      </span>
      <div className="flex gap-1">
        <Button size="icon" variant="ghost" aria-label="Previous page" disabled={offset === 0} onClick={() => onChange(offset - pageSize)}>
          <ChevronLeft className="size-4" />
        </Button>
        <Button size="icon" variant="ghost" aria-label="Next page" disabled={offset + pageSize >= total} onClick={() => onChange(offset + pageSize)}>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
