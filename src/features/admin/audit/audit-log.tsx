"use client";

import { Download, RefreshCw, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { QueryState } from "@/components/shared/query-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { useCursorPages } from "@/hooks/use-cursor-pages";
import { useSearchQuery } from "@/hooks/use-search-query";
import type { AuditPage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AuditFilters, NO_FILTERS } from "./audit-filters";
import { AuditTable } from "./audit-table";
import { exportCsv } from "./export-csv";

export function AuditLog() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const { query, setQuery, q } = useSearchQuery();
  const log = useCursorPages<AuditPage>("/admin/audit", { ...filters, q, limit: 50 });

  return (
    <>
      <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
        <AuditFilters values={filters} onChange={(changes) => setFilters((current) => ({ ...current, ...changes }))} query={query} onQuery={setQuery} />
        <div className="flex gap-2">
          <Button variant="secondary" size="icon" aria-label="Refresh" onClick={() => log.mutate()}>
            <RefreshCw className={cn("size-4", log.isValidating && "animate-spin")} />
          </Button>
          <Button variant="secondary" onClick={() => exportCsv(log.items)} disabled={log.items.length === 0}>
            <Download className="size-4" /> CSV
          </Button>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-2 text-xs text-muted">
        <ShieldAlert className="size-3.5 text-iris" />
        {log.data?.[0]?.total_24h ?? 0} events in the last 24 hours. Entries are append-only and never contain secret values.
      </div>

      <Card className="overflow-hidden">
        <QueryState
          query={log}
          errorTitle="Audit log didn't load"
          skeleton={<ListSkeleton rows={8} />}
          empty={log.items.length === 0 && <EmptyState title="No matching events" description="Try widening the date range or clearing a filter." />}
        >
          {() => <AuditTable entries={log.items} stale={log.isLoading} />}
        </QueryState>
        {log.hasMore && (
          <div className="border-t border-line p-3 text-center">
            <Button variant="ghost" onClick={log.loadMore} loading={log.loadingMore}>Load older events</Button>
          </div>
        )}
      </Card>
    </>
  );
}
