import { ProjectBadge } from "@/components/shared/project-badge";
import { Card } from "@/components/ui/card";
import { CREDENTIAL_TYPE } from "@/lib/constants";
import { KIND } from "../kinds";
import { CredentialAvatar, CredentialTitle, Identifier, lastRevealed, type CredentialItemProps } from "./credential-parts";
import { SecretValue } from "./secret-value";

/** One credential in the grid layout. */
export function CredentialCard({ credential, kind, showProject, menu }: CredentialItemProps) {
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <CredentialAvatar name={credential.name} kind={kind} />
        <div className="min-w-0 flex-1">
          <CredentialTitle credential={credential} kind={kind} />
          <div className="mt-1 flex min-w-0 flex-col gap-0.5">
            <Identifier value={credential.identifier} />
            {showProject && <ProjectBadge project={credential.project} asLink={false} />}
          </div>
        </div>
        {menu}
      </div>
      <SecretValue credentialId={credential.id} label={KIND[kind].secretLabel.toLowerCase()} />
      <p className="text-xs text-faint">{lastRevealed(credential)} · {CREDENTIAL_TYPE[credential.type]}</p>
    </Card>
  );
}
