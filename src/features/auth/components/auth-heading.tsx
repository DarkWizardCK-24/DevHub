import type { ReactNode } from "react";

export function AuthHeading({ title, description }: { title: string; description: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-[26px] font-medium tracking-[-0.035em] text-ink">{title}</h1>
      <p className="mt-2 text-sm font-medium text-muted">{description}</p>
    </div>
  );
}
