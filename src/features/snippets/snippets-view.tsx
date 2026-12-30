"use client";

import { Pencil, Star, Trash2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FolderIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shell/page-header";
import { ActionMenu } from "@/components/ui/action-menu";
import { AddButton } from "@/components/ui/add-button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { CardGridSkeleton } from "@/components/ui/list-skeleton";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { ViewToggle } from "@/components/ui/view-toggle";
import { runMutation } from "@/hooks/run-mutation";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { useItemDialog } from "@/hooks/use-item-dialog";
import { useOptimisticPatch } from "@/hooks/use-optimistic-patch";
import { useSearchQuery } from "@/hooks/use-search-query";
import { useUrlTrigger } from "@/hooks/use-url-trigger";
import { useViewMode } from "@/hooks/use-view-mode";
import { AFFECTED_BY } from "@/lib/api/affected";
import { LANGUAGES, options } from "@/lib/constants";
import type { Language, Page, Snippet } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SnippetCard } from "./components/snippet-card";
import { SnippetForm } from "./components/snippet-form";
import { SnippetRow } from "./components/snippet-row";
import { SnippetViewer } from "./components/snippet-viewer";

type SnippetFilter = "" | Language | "favorites";

const FILTERS: { value: SnippetFilter; label: string }[] = [{ value: "", label: "All" }, { value: "favorites", label: "★ Favorites" }, ...options(LANGUAGES)];

/**
 * Which snippet is open in the viewer. `linkedId` comes from the URL (?snippet=…, used by
 * search results) and is dropped from it when the viewer closes.
 */
function useViewer(snippets: Snippet[], linkedId?: string) {
  const router = useRouter();
  const pathname = usePathname();
  const [openId, setOpenId] = useState(linkedId);
  useUrlTrigger(linkedId, setOpenId);

  const close = () => {
    setOpenId(undefined);
    if (linkedId) router.replace(pathname);
  };
  return { snippet: snippets.find((snippet) => snippet.id === openId), open: setOpenId, close };
}

/** `openSnippetId` / `openNew` come from the URL so other screens can link into this one. */
export function SnippetsView({ openNew = false, openSnippetId }: { openNew?: boolean; openSnippetId?: string }) {
  const [filter, setFilter] = useState<SnippetFilter>("");
  const { query, setQuery, q } = useSearchQuery();
  const [view, setView] = useViewMode("snippets", "grid");
  const favorites = filter === "favorites";
  const snippets = useApi<Page<Snippet>>("/snippets", {
    language: favorites ? undefined : filter,
    favorite: favorites || undefined,
    q,
    limit: 200,
  });
  const patchSnippet = useOptimisticPatch("/snippets", snippets.mutate);
  const viewer = useViewer(snippets.data?.items ?? [], openSnippetId);
  const dialog = useItemDialog<Snippet>(openNew);
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "snippet", path: "/snippets", affects: AFFECTED_BY.snippet });
  const filtered = Boolean(q || filter);

  const toggleFavorite = (snippet: Snippet) =>
    runMutation(() => patchSnippet(snippet, { is_favorite: !snippet.is_favorite }), { failure: "Favorite not changed" });

  const renderActions = (snippet: Snippet) => (
    <>
      <button
        type="button"
        onClick={() => toggleFavorite(snippet)}
        aria-label={snippet.is_favorite ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={snippet.is_favorite}
        className="grid size-8 place-items-center rounded-lg hover:bg-raised"
      >
        <Star className={cn("size-4", snippet.is_favorite ? "fill-accent text-accent" : "text-faint")} />
      </button>
      <ActionMenu
        items={[
          { label: "Edit", icon: Pencil, onSelect: () => dialog.edit(snippet) },
          { label: "Delete", icon: Trash2, danger: true, onSelect: () => askToDelete({ id: snippet.id, description: `"${snippet.title}" will be permanently deleted.` }) },
        ]}
      />
    </>
  );
  const propsOf = (snippet: Snippet) => ({ snippet, actions: renderActions(snippet), onOpen: () => viewer.open(snippet.id) });

  return (
    <>
      <PageHeader
        title="Snippets"
        description="Code you reach for again and again."
        actions={<AddButton onClick={dialog.create} className="w-full md:w-auto">New snippet</AddButton>}
      />
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex gap-2">
          <SearchInput value={query} onValueChange={setQuery} placeholder="Search titles and code" className="flex-1 md:max-w-sm" />
          <ViewToggle value={view} onChange={setView} />
        </div>
        <FilterChips label="Language" value={filter} onChange={setFilter} options={FILTERS} />
      </div>

      <QueryState
        query={snippets}
        errorTitle="Snippets didn't load"
        skeleton={<CardGridSkeleton />}
        framed
        empty={snippets.data?.items.length === 0 && (
          <EmptyState
            illustration={<FolderIllustration />}
            title={filtered ? "No matching snippets" : "Your snippet library is empty"}
            description={filtered ? "Try another language or search." : "Save the code you keep looking up: hooks, queries, scripts, configs."}
            action={!filtered && <AddButton onClick={dialog.create}>New snippet</AddButton>}
          />
        )}
      >
        {({ items }) =>
          view === "grid" ? (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {items.map((snippet) => <SnippetCard key={snippet.id} {...propsOf(snippet)} />)}
            </div>
          ) : (
            <Card className="overflow-hidden">
              <ul className="divide-y divide-line">
                {items.map((snippet) => <SnippetRow key={snippet.id} {...propsOf(snippet)} compact={view === "compact"} />)}
              </ul>
            </Card>
          )
        }
      </QueryState>

      <SnippetViewer
        snippet={viewer.snippet}
        onClose={viewer.close}
        onEdit={(snippet) => {
          viewer.close();
          dialog.edit(snippet);
        }}
      />
      <Modal open={dialog.isOpen} onClose={dialog.close} title={dialog.item ? "Edit snippet" : "New snippet"} className="md:max-w-2xl">
        {dialog.isOpen && <SnippetForm snippet={dialog.item} onClose={dialog.close} />}
      </Modal>
      {deleteDialog}
    </>
  );
}
