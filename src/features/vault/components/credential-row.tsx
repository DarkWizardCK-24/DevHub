import { ProjectBadge } from "@/components/shared/project-badge";
import { CREDENTIAL_TYPE } from "@/lib/constants";
import { KIND } from "../kinds";
import { CredentialAvatar, CredentialTitle, Identifier, lastRevealed, type CredentialItemProps } from "./credential-parts";
import { SecretValue } from "./secret-value";

/** One credential in the list layout. */
export function CredentialRow({ credential, kind, showProject, menu }: CredentialItemProps) {
  return (
    <li className="px-4 py-3.5">
      <div className="flex items-start gap-3">
        <CredentialAvatar name={credential.name} kind={kind} />
        <div className="min-w-0 flex-1">
          <CredentialTitle credential={credential} kind={kind} />
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-faint">
            <Identifier value={credential.identifier} />
            {showProject && <ProjectBadge project={credential.project} asLink={false} />}
            <span>{CREDENTIAL_TYPE[credential.type]}</span>
            <span>{lastRevealed(credential)}</span>
          </div>
          <SecretValue credentialId={credential.id} label={KIND[kind].secretLabel.toLowerCase()} className="mt-2" />
        </div>
        {menu}
      </div>
    </li>
  );
}
