"use client";

import { useState } from "react";
import { toast } from "sonner";
import { refresh } from "@/hooks/use-api";
import { AFFECTED_BY } from "@/lib/api/affected";
import { api, errorMessage } from "@/lib/api/client";
import type { StoredFile } from "@/lib/types";

const MAX_BYTES = 50 * 1024 * 1024; // matches the bucket / API limit
const DONE_VISIBLE_MS = 2500;

export interface UploadItem {
  id: string;
  name: string;
  size: number;
  progress: number;
  state: "uploading" | "done" | "error";
  error?: string;
}

/** Uploads files one after another and tracks each one's progress. */
export function useUploads(projectId?: string) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const patch = (id: string, changes: Partial<UploadItem>) => setItems((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  const dismiss = (id: string) => setItems((list) => list.filter((item) => item.id !== id));

  /** Resolves to whether the file was stored; failures stay listed until dismissed. */
  async function uploadOne(file: File): Promise<boolean> {
    const id = crypto.randomUUID();
    const item: UploadItem = { id, name: file.name, size: file.size, progress: 0, state: "uploading" };
    if (file.size > MAX_BYTES) {
      setItems((list) => [...list, { ...item, state: "error", error: "Larger than 50 MB" }]);
      return false;
    }
    setItems((list) => [...list, item]);

    const form = new FormData();
    form.append("file", file);
    if (projectId) form.append("project_id", projectId);
    try {
      await api.upload<StoredFile>("/files", form, (progress) => patch(id, { progress }));
    } catch (error) {
      patch(id, { state: "error", error: errorMessage(error) });
      return false;
    }
    patch(id, { state: "done", progress: 100 });
    setTimeout(() => dismiss(id), DONE_VISIBLE_MS);
    return true;
  }

  async function upload(files: File[]) {
    let stored = 0;
    for (const file of files) if (await uploadOne(file)) stored++;
    if (stored === 0) return;
    await refresh(...AFFECTED_BY.file);
    if (files.length > 1) toast.success(stored === files.length ? `Uploaded ${stored} files` : `Uploaded ${stored} of ${files.length} files`);
  }

  return { items, upload, dismiss };
}
