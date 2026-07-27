import type { Rule } from "@/types";

export const tokenBalanceRules: Rule[] = [
  {
    id: "insufficient-token-balance",
    label: "Insufficient token balance",
    category: "token-balance",
    programScope: ["SPL Token", "Token-2022"],
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("custom program error: 0x1") ||
        logs.includes("insufficient funds") ||
        logs.includes("insufficient lamports") ||
        (logs.includes("error") && logs.includes("transfer"))
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("custom program error: 0x1")) s += 0.5;
      if (logs.includes("insufficient funds")) s += 0.3;
      if (logs.includes("transfer")) s += 0.15;
      if (
        ctx.programIds.some(
          (p) =>
            p === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" ||
            p === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
        )
      )
        s += 0.15;
      return Math.min(s, 0.98);
    },
    evidence: (ctx) => {
      return ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("error: 0x1") ||
          l.toLowerCase().includes("insufficient") ||
          l.toLowerCase().includes("transfer")
      );
    },
    fix: [
      "Check the token account balance before sending the transaction",
      "Verify the source ATA has sufficient tokens",
      "Retry with a smaller amount or fund the account first",
    ],
  },
  {
    id: "insufficient-sol-for-fees",
    label: "Insufficient SOL for transaction fees",
    category: "token-balance",
    programScope: ["System Program"],
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("insufficient lamports") ||
        (logs.includes("transfer:") && logs.includes("insufficient"))
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("insufficient lamports")) s += 0.7;
      if (logs.includes("system program")) s += 0.15;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("insufficient lamports") ||
          l.toLowerCase().includes("system program")
      ),
    fix: [
      "Fund the wallet with enough SOL to cover the transaction fee",
      "Check the fee payer account balance",
      "Use `getMinimumBalanceForRentExemption` to calculate required SOL",
    ],
  },
];
