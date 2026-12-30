import { Check } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { timeAgo } from "@/lib/format";
import type { SaveState } from "../use-note-draft";

export function SaveStatus({ state, savedAt, untitled }: { state: SaveState; savedAt: string; untitled: boolean }) {
  switch (state) {
    case "saved":
      return <span className="flex items-center gap-1.5 text-mint"><Check className="size-3.5" /> Saved {timeAgo(savedAt)}</span>;
    case "dirty":
      return <span className="text-faint">Unsaved changes</span>;
    case "saving":
      return <span className="flex items-center gap-1.5 text-muted"><Spinner size="sm" className="text-muted" /> Saving…</span>;
    case "error":
      return <span className="text-coral">{untitled ? "Title can't be empty" : "Not saved, retrying on next edit"}</span>;
  }
}
