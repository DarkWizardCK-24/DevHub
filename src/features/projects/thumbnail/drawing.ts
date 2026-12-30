/** Artwork size; the SVG is scaled to its container. */
export const W = 400;
export const H = 220;

/** mulberry32: small, fast, seedable PRNG. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** What a pattern draws with: seeded randomness, its palette, and a page-unique id for SVG defs. */
export interface PatternContext {
  r: () => number;
  pal: string[];
  id: string;
}

/** A random number between a and b. */
export const between = (r: () => number, a: number, b: number) => a + r() * (b - a);
/** Rounded to one decimal, to keep the SVG small. */
export const n = (v: number) => Math.round(v * 10) / 10;
