/**
 * Line illustrations for empty states. Strokes use currentColor (muted) with
 * one accent detail, so they adapt to both themes without separate assets.
 */
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const accent = { fill: "none", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", className: "stroke-accent" } as const;

export function BoardIllustration({ className = "h-24 w-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden>
      <rect x="8" y="14" width="34" height="70" rx="6" {...base} />
      <rect x="47" y="14" width="34" height="70" rx="6" {...base} />
      <rect x="86" y="14" width="34" height="70" rx="6" {...base} strokeDasharray="4 4" />
      <rect x="13" y="24" width="24" height="12" rx="3" {...base} />
      <rect x="13" y="41" width="24" height="12" rx="3" {...base} />
      <rect x="52" y="24" width="24" height="12" rx="3" className="fill-accent-soft stroke-accent" strokeWidth={1.6} />
      <path d="M103 44v10M98 49h10" {...base} />
    </svg>
  );
}

export function FolderIllustration({ className = "h-24 w-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden>
      <path d="M18 28a6 6 0 0 1 6-6h22l8 8h50a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" {...base} />
      <path d="M18 40h92" {...base} />
      <path d="M54 58l-6 5 6 5M74 58l6 5-6 5M66 55l-4 16" {...accent} />
    </svg>
  );
}

export function RocketIllustration({ className = "h-24 w-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden>
      <path d="M64 12c12 8 18 22 18 38l-8 12H54l-8-12c0-16 6-30 18-38z" {...base} />
      <circle cx="64" cy="38" r="6" className="fill-accent-soft stroke-accent" strokeWidth={1.6} />
      <path d="M46 50l-10 10 8 4M82 50l10 10-8 4" {...base} />
      <path d="M58 70l-2 10M64 70v14M70 70l2 10" {...accent} />
    </svg>
  );
}

export function TimelineIllustration({ className = "h-24 w-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden>
      <path d="M30 14v68" {...base} />
      <circle cx="30" cy="24" r="5" className="fill-accent-soft stroke-accent" strokeWidth={1.6} />
      <circle cx="30" cy="48" r="5" {...base} />
      <circle cx="30" cy="72" r="5" {...base} strokeDasharray="3 3" />
      <path d="M44 22h48M44 28h30M44 46h56M44 52h22M44 70h40" {...base} />
    </svg>
  );
}

export function VaultIllustration({ className = "h-24 w-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden>
      <rect x="28" y="14" width="72" height="68" rx="8" {...base} />
      <circle cx="64" cy="48" r="16" {...base} />
      <circle cx="64" cy="48" r="5" className="fill-accent-soft stroke-accent" strokeWidth={1.6} />
      <path d="M64 32v6M64 58v6M48 48h6M74 48h6" {...base} />
      <path d="M36 82v6M92 82v6" {...base} />
    </svg>
  );
}
