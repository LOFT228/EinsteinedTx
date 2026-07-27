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

/**
 * Reads the numeric custom error code from a transaction error object.
 * Solana returns `{ InstructionError: [index, { Custom: 6010 }] }`.
 */
export function extractCustomErrorCode(err: unknown): number | null {
  if (!err || typeof err !== "object") return null;

  const instructionError = (err as Record<string, unknown>)["InstructionError"];
  if (!Array.isArray(instructionError) || instructionError.length < 2) return null;

  const reason = instructionError[1];
  if (reason && typeof reason === "object") {
    const custom = (reason as Record<string, unknown>)["Custom"];
    if (typeof custom === "number") return custom;
  }
  return null;
}

/**
 * Classifies a numeric error code against Anchor's reserved ranges.
 *
 * Anchor partitions the error space, so the code alone narrows the cause even
 * when the program's IDL is unavailable. User-defined errors start at 6000,
 * which means `code - 6000` is the zero-based position in the program's
 * `#[error_code]` enum — a concrete thing to look up in the source.
 */
export function describeAnchorErrorCode(code: number): string | null {
  if (code >= 6000) {
    return `Anchor user-defined error #${code - 6000} (code ${code}) — the ${
      code - 6000 + 1
    }th variant in the program's #[error_code] enum`;
  }
  if (code >= 3000 && code < 4000) {
    return `Anchor account error (code ${code}) — account resolution or type mismatch`;
  }
  if (code >= 2500 && code < 3000) {
    return `Anchor require! violation (code ${code})`;
  }
  if (code >= 2000 && code < 2500) {
    return `Anchor constraint violation (code ${code}) — an #[account(...)] constraint failed`;
  }
  if (code >= 1000 && code < 2000) {
    return `Anchor IDL instruction error (code ${code})`;
  }
  if (code >= 100 && code < 1000) {
    return `Anchor instruction error (code ${code})`;
  }
  return null;
}
