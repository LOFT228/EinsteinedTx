import type { Rule } from "@/types";

export const expiredTransactionRules: Rule[] = [
  {
    id: "blockhash-expired",
    label: "Blockhash expired — transaction too old",
    category: "expired-transaction",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("blockhash not found") ||
        logs.includes("block height exceeded") ||
        logs.includes("transaction has already been processed") ||
        (typeof ctx.err === "object" &&
          ctx.err !== null &&
          JSON.stringify(ctx.err).includes("BlockhashNotFound"))
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      const errStr = JSON.stringify(ctx.err ?? "").toLowerCase();
      if (logs.includes("blockhash not found") || errStr.includes("blockhashnotfound")) s += 0.85;
      if (logs.includes("block height exceeded")) s += 0.7;
      if (logs.includes("already been processed")) s += 0.5;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("blockhash") ||
          l.toLowerCase().includes("block height") ||
          l.toLowerCase().includes("already been processed")
      ),
    fix: [
      "Use a fresh blockhash via `getLatestBlockhash()` right before sending",
      "Set `maxRetries` and use `confirmTransaction` with the blockhash context",
      "Consider using durable nonces for long-lived transactions",
      "Reduce the time between signing and sending",
    ],
  },
];
