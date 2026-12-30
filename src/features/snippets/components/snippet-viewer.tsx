import { Pencil } from "lucide-react";
import { ProjectBadge } from "@/components/shared/project-badge";
import { TagChip } from "@/components/shared/tag-picker";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Modal } from "@/components/ui/modal";
import type { Snippet } from "@/lib/types";
import { LanguageDot } from "./language-dot";

/** The whole snippet in a dialog; open while `snippet` is set. */
export function SnippetViewer({ snippet, onClose, onEdit }: { snippet?: Snippet; onClose: () => void; onEdit: (snippet: Snippet) => void }) {
  return (
    <Modal open={Boolean(snippet)} onClose={onClose} title={snippet?.title ?? ""} description={snippet?.description ?? undefined} className="md:max-w-3xl">
      {snippet && (
        <div className="space-y-3">
          <CodeBlock code={snippet.code} language={snippet.language} />
          <div className="flex flex-wrap items-center gap-3">
            <LanguageDot language={snippet.language} />
            <ProjectBadge project={snippet.project} />
            {snippet.tags.map((tag) => <TagChip key={tag.id} tag={tag} />)}
            <Button size="sm" variant="secondary" className="ml-auto" onClick={() => onEdit(snippet)}>
              <Pencil className="size-3.5" /> Edit
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
