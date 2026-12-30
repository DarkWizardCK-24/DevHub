"use client";

import { useEffect, useRef, useState } from "react";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { SearchInput } from "@/components/ui/search-input";
import { useApi } from "@/hooks/use-api";
import { useSearchQuery } from "@/hooks/use-search-query";
import { keysOf } from "@/lib/constants";
import type { SearchEntity, SearchResult } from "@/lib/types";
import { RESULT_TYPES, SearchResultRow } from "./components/search-result-row";

export function SearchView({ initialQuery = "" }: { initialQuery?: string }) {
  const { query, setQuery, q } = useSearchQuery(initialQuery, 250);
  const [type, setType] = useState<"" | SearchEntity>("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const search = useApi<{ results: SearchResult[] }>(q ? "/search" : null, { q, types: type ? [type] : undefined, limit_per_type: 10 });
  const results = search.data?.results ?? [];
  // With a type selected the other types aren't loaded, so there is nothing to count.
  const countOf = (entity: SearchEntity) => (type ? undefined : results.filter((result) => result.type === entity).length || undefined);

  return (
    <>
      <PageHeader title="Search" description="Projects, tasks, notes, snippets, files, links and builds." />
      <SearchInput ref={input} value={query} onValueChange={setQuery} placeholder="Search everything…" className="mb-4 [&_input]:h-12 [&_input]:text-base" />
      {q && (
        <div className="mb-4">
          <FilterChips
            label="Result type"
            value={type}
            onChange={setType}
            options={[{ value: "", label: "All" }, ...keysOf(RESULT_TYPES).map((entity) => ({ value: entity, label: RESULT_TYPES[entity].label, count: countOf(entity) }))]}
          />
        </div>
      )}

      <Card className="overflow-hidden">
        {!q ? (
          <EmptyState title="Find anything" description="Start typing. Partial words work: “kube” finds “Kubernetes”." />
        ) : (
          <QueryState
            query={search}
            errorTitle="Search failed"
            skeleton={<ListSkeleton rows={4} />}
            empty={results.length === 0 && <EmptyState title="No results" description={`Nothing matches “${q}”. Try fewer or different words.`} />}
          >
            {() => <ul className="divide-y divide-line">{results.map((result) => <SearchResultRow key={`${result.type}-${result.id}`} result={result} />)}</ul>}
          </QueryState>
        )}
      </Card>
    </>
  );
}
