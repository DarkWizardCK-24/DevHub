"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { VaultIllustration } from "@/components/illustrations";
import { QueryState } from "@/components/shared/query-state";
import { ActionMenu } from "@/components/ui/action-menu";
import { AddButton } from "@/components/ui/add-button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { ViewToggle } from "@/components/ui/view-toggle";
import { useApi } from "@/hooks/use-api";
import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { useItemDialog } from "@/hooks/use-item-dialog";
import { useSearchQuery } from "@/hooks/use-search-query";
import { useViewMode } from "@/hooks/use-view-mode";
import { AFFECTED_BY } from "@/lib/api/affected";
import { ENVIRONMENT, options } from "@/lib/constants";
import type { Credential, Environment } from "@/lib/types";
import { CredentialCard } from "./components/credential-card";
import { CredentialForm } from "./components/credential-form";
import { CredentialRow } from "./components/credential-row";
import { CredentialTable } from "./components/credential-table";
import { KIND, type VaultKind } from "./kinds";

/** One of the two vaults: its filters, its credentials and the form to add or rotate them. */
export function VaultView({ kind, projectId, openNew = false }: { kind: VaultKind; projectId?: string; openNew?: boolean }) {
  const copy = KIND[kind];
  const showProject = !projectId;
  const [view, setView] = useViewMode(`vault-${kind}`, "list");
  const [environment, setEnvironment] = useState<"" | Environment>("");
  const { query, setQuery, q } = useSearchQuery();
  const dialog = useItemDialog<Credential>(openNew);
  const [askToDelete, deleteDialog] = useConfirmDelete({ noun: "entry", path: "/credentials", affects: AFFECTED_BY.credential });
  const credentials = useApi<Credential[]>("/credentials", { project_id: projectId, environment, kind, q });
  const filtered = Boolean(q || environment);

  const renderMenu = (credential: Credential) => (
    <ActionMenu
      items={[
        { label: "Edit or rotate", icon: Pencil, onSelect: () => dialog.edit(credential) },
        {
          label: "Delete",
          icon: Trash2,
          danger: true,
          onSelect: () => askToDelete({ id: credential.id, description: `"${credential.name}" will be permanently destroyed. Make sure you don't still need it.` }),
        },
      ]}
    />
  );

  const renderList = (items: Credential[]) => {
    if (view === "compact") return <CredentialTable credentials={items} kind={kind} showProject={showProject} renderMenu={renderMenu} />;
    const Item = view === "grid" ? CredentialCard : CredentialRow;
    const list = items.map((credential) => <Item key={credential.id} credential={credential} kind={kind} showProject={showProject} menu={renderMenu(credential)} />);
    return view === "grid" ? (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list}</div>
    ) : (
      <Card className="overflow-hidden"><ul className="divide-y divide-line">{list}</ul></Card>
    );
  };

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterChips label="Environment" value={environment} onChange={setEnvironment} options={[{ value: "", label: "All" }, ...options(ENVIRONMENT)]} />
        <div className="flex gap-2">
          <SearchInput value={query} onValueChange={setQuery} placeholder={copy.searchPlaceholder} className="min-w-0 flex-1 md:w-60" />
          <ViewToggle value={view} onChange={setView} />
          <AddButton onClick={dialog.create}><span className="hidden sm:inline">{copy.add}</span><span className="sm:hidden">Add</span></AddButton>
        </div>
      </div>

      <QueryState
        query={credentials}
        errorTitle="Vault didn't load"
        skeleton={<Card><ListSkeleton /></Card>}
        framed
        empty={credentials.data?.length === 0 && (
          <EmptyState
            illustration={<VaultIllustration />}
            title={filtered ? "Nothing matches" : copy.empty}
            description={filtered ? "Try another environment or search." : copy.emptyHint}
            action={!filtered && <AddButton onClick={dialog.create}>{copy.add}</AddButton>}
          />
        )}
      >
        {renderList}
      </QueryState>

      <Modal open={dialog.isOpen} onClose={dialog.close} title={dialog.item ? copy.editTitle : copy.add}>
        {dialog.isOpen && <CredentialForm kind={kind} credential={dialog.item} projectId={projectId} onClose={dialog.close} />}
      </Modal>
      {deleteDialog}
    </>
  );
}
