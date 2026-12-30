/** First match wins: Edge also says "Chrome", Chrome also says "Safari", Android also says "Linux". */
const BROWSERS: [RegExp, string][] = [
  [/Edg\//, "Edge"],
  [/Chrome\//, "Chrome"],
  [/Firefox\//, "Firefox"],
  [/Safari\//, "Safari"],
];
const SYSTEMS: [RegExp, string][] = [
  [/Windows/, "Windows"],
  [/iPhone|iPad/, "iOS"],
  [/Mac OS/, "macOS"],
  [/Android/, "Android"],
  [/Linux/, "Linux"],
];

const firstMatch = (table: [RegExp, string][], text: string) => table.find(([pattern]) => pattern.test(text))?.[1];

/** "Chrome on Windows" from a user-agent header. */
export function browserName(userAgent: string | null): string {
  if (!userAgent) return "unknown";
  const browser = firstMatch(BROWSERS, userAgent) ?? userAgent.slice(0, 24);
  const system = firstMatch(SYSTEMS, userAgent);
  return system ? `${browser} on ${system}` : browser;
}
