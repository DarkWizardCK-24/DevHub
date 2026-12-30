import { CheckCircle2, CloudUpload, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { cn, formatBytes } from "@/lib/utils";
import type { UploadItem } from "../use-uploads";

const STATE_ICON = {
  uploading: <CloudUpload className="size-5 text-accent" />,
  done: <CheckCircle2 className="size-5 text-mint" />,
  error: <XCircle className="size-5 text-coral" />,
};

export function UploadProgress({ item, onDismiss }: { item: UploadItem; onDismiss: () => void }) {
  const failed = item.state === "error";
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
      <div className="flex items-center gap-3 rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5">
        {STATE_ICON[item.state]}
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-3 text-sm">
            <span className="truncate font-medium">{item.name}</span>
            <span className="shrink-0 text-xs text-faint">{failed ? item.error : `${formatBytes(item.size)} · ${item.progress}%`}</span>
          </div>
          {!failed && (
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-raised">
              <div className={cn("h-full rounded-full transition-[width]", item.state === "done" ? "bg-mint" : "bg-accent")} style={{ width: `${item.progress}%` }} />
            </div>
          )}
        </div>
        {failed && (
          <button type="button" onClick={onDismiss} className="text-xs text-muted hover:text-ink">
            Dismiss
          </button>
        )}
      </div>
    </motion.div>
  );
}
