import { useId } from "react";
import { cn } from "@/lib/utils";
import type { ThumbSpec } from "./assignment";
import { H, W, between, n, rng } from "./drawing";
import { PALETTE_COLORS } from "./palettes";
import { PATTERNS } from "./patterns";

export function ThumbnailArt({ spec, className }: { spec: ThumbSpec; className?: string }) {
  const id = `t${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const pal = PALETTE_COLORS[spec.c % PALETTE_COLORS.length];
  const r = rng(spec.s ^ (spec.p * 7919 + spec.c * 104729));
  const angle = n(between(r, 100, 170));
  const art = PATTERNS[spec.p % PATTERNS.length]({ r, pal, id });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={cn("block size-full", className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}-bg`} gradientTransform={`rotate(${angle} .5 .5)`}>
          <stop offset="0" stopColor={pal[0]} />
          <stop offset="1" stopColor={pal[1]} />
        </linearGradient>
        <filter id={`${id}-blur`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <pattern id={`${id}-dots`} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.9" fill="#fff" fillOpacity="0.16" />
        </pattern>
        <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {art}
      <rect width={W} height={H} fill={`url(#${id}-dots)`} />
      <rect width={W} height={H} fill={`url(#${id}-gloss)`} />
    </svg>
  );
}
