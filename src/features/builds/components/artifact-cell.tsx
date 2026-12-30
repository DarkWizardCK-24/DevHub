"use client";

import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { openFile } from "@/features/files/file-actions";
import { runMutation } from "@/hooks/run-mutation";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api } from "@/lib/api/client";
import type { Build } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

/** Download link for a build's artifact, or a button to attach one. */
export function ArtifactCell({ build }: { build: Build }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const { artifact } = build;

  async function upload(file: File) {
    const form = new FormData();
    form.append("file", file);
    setProgress(0);
    await runMutation(() => api.upload(`/builds/${build.id}/artifact`, form, setProgress), {
      success: "Artifact uploaded",
      failure: "Artifact not uploaded",
      affects: AFFECTED_BY.build,
    });
    setProgress(null);
  }

  if (progress !== null) {
    return <span className="flex items-center gap-2 text-xs text-muted"><Spinner size="sm" /> {progress}%</span>;
  }
  if (artifact) {
    return (
      <button type="button" onClick={() => openFile(artifact.id, { download: true })} className="flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
        <Download className="size-3.5" /> {artifact.name} <span className="text-faint">({formatBytes(artifact.size_bytes)})</span>
      </button>
    );
  }
  return (
    <>
      <button type="button" onClick={() => input.current?.click()} className="flex items-center gap-1.5 text-xs text-muted hover:text-ink">
        <Upload className="size-3.5" /> Attach artifact
      </button>
      <input
        ref={input}
        type="file"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // choosing the same file again must fire onChange
          if (file) upload(file);
        }}
      />
    </>
  );
}
