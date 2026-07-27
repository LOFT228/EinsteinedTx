import type { Rule } from "@/types";

export const slippageRules: Rule[] = [
  {
    id: "slippage-exceeded",
    label: "Slippage tolerance exceeded",
    category: "slippage",
    programScope: ["Jupiter", "Raydium", "Orca", "Meteora"],
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("slippage") ||
        logs.includes("exceeds desired") ||
        logs.includes("too little received") ||
        logs.includes("amount out below minimum") ||
        logs.includes("custom program error: 0x1771")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("slippage")) s += 0.6;
      if (logs.includes("exceeds desired")) s += 0.5;
      if (logs.includes("too little received")) s += 0.5;
      if (logs.includes("amount out below minimum")) s += 0.55;
      if (logs.includes("0x1771")) s += 0.65;
      // Boost if a known DEX program is present
      const dexPrograms = [
        "JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4", // Jupiter v6
        "whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc",   // Orca Whirlpool
        "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8", // Raydium AMM
      ];
      if (ctx.programIds.some((p) => dexPrograms.includes(p))) s += 0.15;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("slippage") ||
          l.toLowerCase().includes("exceeds") ||
          l.toLowerCase().includes("minimum") ||
          l.toLowerCase().includes("0x1771")
      ),
    fix: [
      "Increase the slippage tolerance in your swap configuration",
      "Use a more recent quote before submitting the swap",
      "Consider using a priority fee to get faster execution",
      "Check if the pool liquidity is sufficient for your trade size",
    ],
  },
];
