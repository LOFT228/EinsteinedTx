import type { Rule } from "@/types";
import {
  hasErrorCode,
  logsInclude,
  logsIncludeAny,
  linesMatching,
  involvesProgram,
} from "./utils";

/** Known DEX / aggregator programs whose slippage codes we recognize. */
const DEX_PROGRAM_IDS = [
  "JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4", // Jupiter v6
  "JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDD33WcGuJB", // Jupiter v4
  "whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc", // Orca Whirlpool
  "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8", // Raydium AMM
  "CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK", // Raydium CLMM
  "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo", // Meteora DLMM
];

/** Jupiter slippage error codes: 0x1771 = SlippageToleranceExceeded. */
const SLIPPAGE_ERROR_CODES = ["0x1771", "0x1786"];

export const slippageRules: Rule[] = [
  {
    id: "slippage-exceeded",
    label: "Slippage tolerance exceeded",
    category: "slippage",
    programScope: ["Jupiter", "Raydium", "Orca", "Meteora"],
    match: (ctx) =>
      logsIncludeAny(ctx.logs, [
        "slippage",
        "exceeds desired",
        "too little received",
        "amount out below minimum",
      ]) || SLIPPAGE_ERROR_CODES.some((c) => hasErrorCode(ctx.logs, c)),
    score: (ctx) => {
      let s = 0;
      if (logsInclude(ctx.logs, "slippage")) s += 0.6;
      if (logsInclude(ctx.logs, "exceeds desired")) s += 0.5;
      if (logsInclude(ctx.logs, "too little received")) s += 0.5;
      if (logsInclude(ctx.logs, "amount out below minimum")) s += 0.55;
      if (SLIPPAGE_ERROR_CODES.some((c) => hasErrorCode(ctx.logs, c))) s += 0.65;
      // Boost when a known DEX/aggregator took part in the transaction.
      if (involvesProgram(ctx.programIds, DEX_PROGRAM_IDS)) s += 0.15;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      linesMatching(ctx.logs, [
        "slippage",
        "exceeds desired",
        "too little received",
        "amount out below minimum",
        ...SLIPPAGE_ERROR_CODES.map((c) => `custom program error: ${c}`),
      ]),
    fix: [
      "Increase the slippage tolerance in your swap configuration",
      "Use a more recent quote before submitting the swap",
      "Consider using a priority fee to get faster execution",
      "Check if the pool liquidity is sufficient for your trade size",
    ],
  },
];
