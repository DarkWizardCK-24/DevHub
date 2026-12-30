import type { ReactNode } from "react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { MetaBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ENVIRONMENT } from "@/lib/constants";
import type { Credential } from "@/lib/types";
import { KIND, type VaultKind } from "../kinds";
import { Identifier, type CredentialItemProps } from "./credential-parts";
import { SecretValue } from "./secret-value";

function TableRow({ credential, kind, showProject, menu }: CredentialItemProps) {
  return (
    <tr className="align-middle transition-colors hover:bg-surface-2/50">
      <td className="px-4 py-2">
        <p className="font-medium">{credential.name}</p>
        {showProject && <ProjectBadge project={credential.project} asLink={false} />}
      </td>
      {kind === "accounts" && <td className="px-2 py-2 text-muted">{credential.account_role ?? "–"}</td>}
      <td className="max-w-48 px-2 py-2"><Identifier value={credential.identifier} /></td>
      <td className="px-2 py-2"><MetaBadge meta={ENVIRONMENT[credential.environment]} /></td>
      <td className="px-2 py-1.5"><SecretValue credentialId={credential.id} label={KIND[kind].secretLabel.toLowerCase()} /></td>
      <td className="px-2 py-2">{menu}</td>
    </tr>
  );
}

/** The compact layout: one line per credential. */
export function CredentialTable({ credentials, kind, showProject, renderMenu }: { credentials: Credential[]; kind: VaultKind; showProject: boolean; renderMenu: (credential: Credential) => ReactNode }) {
  const copy = KIND[kind];
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line text-xs text-faint">
          <tr>
            <th className="px-4 py-2.5 font-medium">{copy.nameHeading}</th>
            {kind === "accounts" && <th className="px-2 py-2.5 font-medium">Role</th>}
            <th className="px-2 py-2.5 font-medium">{copy.identifierLabel}</th>
            <th className="px-2 py-2.5 font-medium">Env</th>
            <th className="w-64 px-2 py-2.5 font-medium">{copy.secretLabel}</th>
            <th className="w-10 px-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {credentials.map((credential) => (
            <TableRow key={credential.id} credential={credential} kind={kind} showProject={showProject} menu={renderMenu(credential)} />
          ))}
        </tbody>
      </table>
    </Card>
  );
}
