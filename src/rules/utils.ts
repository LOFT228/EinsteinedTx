/**
 * Shared matching helpers for rules.
 *
 * Why this exists: naive substring matching on error codes produces false
 * positives, because `"custom program error: 0x1788".includes("0x1")` is true.
 * A Jupiter slippage error would then be diagnosed as an SPL Token
 * "insufficient balance" failure. Error codes must be matched with a boundary.
 */

/** Token program IDs whose numeric error codes follow the SPL Token taxonomy. */
export const TOKEN_PROGRAM_IDS = [
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
] as const;

/**
 * True when the logs contain exactly `custom program error: <code>`,
 * not merely a code that starts with it.
 *
 * hasErrorCode(logs, "0x1")  → matches 0x1, but NOT 0x1788 or 0x10
 * hasErrorCode(logs, "0x1771") → matches 0x1771 only
 */
export function hasErrorCode(logs: string[], code: string): boolean {
  const normalized = code.toLowerCase().replace(/^0x/, "");
  // (?![0-9a-f]) prevents matching a longer code with the same prefix.
  const re = new RegExp(`custom program error:\\s*0x${normalized}(?![0-9a-f])`, "i");
  return logs.some((line) => re.test(line));
}

/** Extracts every distinct `custom program error` code found in the logs. */
export function extractErrorCodes(logs: string[]): string[] {
  const codes = new Set<string>();
  for (const line of logs) {
    const matches = line.matchAll(/custom program error:\s*(0x[0-9a-f]+)/gi);
    for (const m of matches) codes.add(m[1].toLowerCase());
  }
  return [...codes];
}

/** Case-insensitive substring test across all log lines. */
export function logsInclude(logs: string[], needle: string): boolean {
  const n = needle.toLowerCase();
  return logs.some((line) => line.toLowerCase().includes(n));
}

/** True when any of the needles appears in the logs. */
export function logsIncludeAny(logs: string[], needles: string[]): boolean {
  return needles.some((n) => logsInclude(logs, n));
}

/** Returns the log lines matching any of the needles (used for evidence). */
export function linesMatching(logs: string[], needles: string[]): string[] {
  const lower = needles.map((n) => n.toLowerCase());
  return logs.filter((line) => {
    const l = line.toLowerCase();
    return lower.some((n) => l.includes(n));
  });
}

/** True when one of the given program IDs took part in the transaction. */
export function involvesProgram(
  programIds: string[],
  candidates: readonly string[]
): boolean {
  return programIds.some((p) => candidates.includes(p));
}
