"use client";

import { CloudUpload } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useUploads } from "../use-uploads";
import { UploadProgress } from "./upload-progress";

/** Drag files in (or tap to choose). Each file uploads with its own progress bar. */
export function UploadZone({ projectId }: { projectId?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { items, upload, dismiss } = useUploads(projectId);

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          upload([...event.dataTransfer.files]);
        }}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed px-6 py-8 text-center transition-colors",
          dragging ? "border-accent bg-accent-soft/50" : "border-line-strong bg-surface hover:border-accent/60",
        )}
      >
        <motion.span animate={dragging ? { y: -4, scale: 1.08 } : { y: 0, scale: 1 }} className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent">
          <CloudUpload className="size-6" />
        </motion.span>
        <span className="font-semibold">
          <span className="hidden md:inline">Drop files here or </span>
          <span className="text-accent">choose files</span>
        </span>
        <span className="text-sm text-muted">Screenshots, PDFs, designs, docs, builds. Up to 50 MB each.</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = ""; // choosing the same files again must fire onChange
          upload(files);
        }}
      />

      <AnimatePresence initial={false}>
        {items.map((item) => <UploadProgress key={item.id} item={item} onDismiss={() => dismiss(item.id)} />)}
      </AnimatePresence>
    </div>
  );
}
