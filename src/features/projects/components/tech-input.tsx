"use client";

import { X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

const MAX_LENGTH = 40;

/** Adds comma-separated names to the list, skipping ones already there whatever their case. */
function addNames(current: string[], text: string): string[] {
  const next = [...current];
  for (const name of text.split(",").map((part) => part.trim().slice(0, MAX_LENGTH))) {
    if (name && !next.some((item) => item.toLowerCase() === name.toLowerCase())) next.push(name);
  }
  return next;
}

/** Technologies as removable chips; Enter, a comma or leaving the field adds what was typed. */
export function TechInput({ value, onChange, error }: { value: string[]; onChange: (names: string[]) => void; error?: string }) {
  const [draft, setDraft] = useState("");

  function add() {
    onChange(addNames(value, draft));
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add();
    } else if (event.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="space-y-1.5">
      <span className="text-[13px] font-medium">Technologies</span>
      <div className="flex flex-wrap items-center gap-1.5 rounded-[var(--radius-control)] border border-line bg-surface-2 p-2 focus-within:border-accent">
        {value.map((name) => (
          <span key={name} className="inline-flex h-7 items-center gap-1 rounded-md bg-raised px-2 text-xs font-medium">
            {name}
            <button type="button" aria-label={`Remove ${name}`} onClick={() => onChange(value.filter((item) => item !== name))} className="text-faint hover:text-ink">
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={add}
          placeholder={value.length ? "" : "Next.js, FastAPI… press Enter"}
          aria-label="Add technology"
          className="min-w-28 flex-1 bg-transparent px-1 py-1 text-sm placeholder:text-faint focus:outline-none"
        />
      </div>
      {error && <p className="text-[13px] text-coral">{error}</p>}
    </div>
  );
}
