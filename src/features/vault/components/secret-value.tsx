"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CopyButton } from "@/components/ui/copy-button";
import { Spinner } from "@/components/ui/spinner";
import { refresh } from "@/hooks/use-api";
import { api, errorMessage } from "@/lib/api/client";
import type { RevealedSecret } from "@/lib/types";
import { cn } from "@/lib/utils";

const REVEAL_SECONDS = 30;

/** Fetches the secret on request and forgets it after REVEAL_SECONDS. */
function useReveal(credentialId: string) {
  const [revealed, setRevealed] = useState<RevealedSecret | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!revealed) return;
    const hideAt = Date.now() + REVEAL_SECONDS * 1000;
    const timer = setInterval(() => {
      const left = Math.ceil((hideAt - Date.now()) / 1000);
      setSecondsLeft(left);
      if (left <= 0) setRevealed(null);
    }, 1000);
    return () => clearInterval(timer);
  }, [revealed]);

  async function reveal(): Promise<RevealedSecret | null> {
    setLoading(true);
    try {
      const secret = await api.post<RevealedSecret>(`/credentials/${credentialId}/reveal`);
      setRevealed(secret);
      setSecondsLeft(REVEAL_SECONDS);
      refresh("/credentials", "/activity");
      return secret;
    } catch (error) {
      toast.error("Couldn't reveal it", { description: errorMessage(error) });
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { revealed, secondsLeft, loading, reveal, hide: () => setRevealed(null) };
}

/** Masked value; reveals for 30 seconds on request, then hides itself. */
export function SecretValue({ credentialId, label, className }: { credentialId: string; label: string; className?: string }) {
  const { revealed, secondsLeft, loading, reveal, hide } = useReveal(credentialId);
  const Icon = revealed ? EyeOff : Eye;

  return (
    <div className={cn("rounded-[var(--radius-control)] border border-line bg-surface-2", className)}>
      <div className="flex items-center gap-2 px-3 py-1.5">
        <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{revealed ? revealed.secret : "•".repeat(14)}</code>
        {revealed && <span className="text-[11px] tabular-nums text-faint">{secondsLeft}s</span>}
        {loading ? (
          <Spinner size="sm" />
        ) : (
          <button
            type="button"
            onClick={() => (revealed ? hide() : reveal())}
            aria-label={`${revealed ? "Hide" : "Reveal"} ${label}`}
            className="grid size-8 place-items-center rounded-lg text-faint hover:bg-raised hover:text-ink"
          >
            <Icon className="size-4" />
          </button>
        )}
        <CopyButton label={`Copy ${label}`} toastLabel={`${label} copied`} text={async () => (revealed ?? (await reveal()))?.secret ?? null} />
      </div>
      {revealed?.notes && <p className="border-t border-line px-3 py-2 text-xs whitespace-pre-wrap text-muted">{revealed.notes}</p>}
    </div>
  );
}
