const CHARACTERS_PER_MINUTE = 500;

export function readingMinutes(body?: string): number | undefined {
  // Link targets, heading marks and table rules are not read.
  const text = body?.replace(/\]\([^)]*\)/g, "]").replace(/[\s#*_`>|[\]!-]/g, "");
  return text ? Math.max(1, Math.round(text.length / CHARACTERS_PER_MINUTE)) : undefined;
}
