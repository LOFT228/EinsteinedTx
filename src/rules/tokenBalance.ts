import type { Rule } from "@/types";
import {
  hasErrorCode,
  logsInclude,
  logsIncludeAny,
  linesMatching,
  involvesProgram,
  TOKEN_PROGRAM_IDS,
} from "./utils";

const INSUFFICIENT_WORDING = [
  "insufficient funds",
  "insufficient lamports",
  "insufficient balance",
  "insufficient tokens",
];

export const tokenBalanceRules: Rule[] = [
  {
    id: "insufficient-token-balance",
    label: "Insufficient token balance",
    category: "token-balance",
    programScope: ["SPL Token", "Token-2022"],
    match: (ctx) => {
      // Explicit wording is always a valid signal.
      if (logsIncludeAny(ctx.logs, INSUFFICIENT_WORDING)) return true;

      // SPL Token error 0x1 means InsufficientFunds — but ONLY inside the token
      // program. The same code in another program means something else entirely,
      // so require the token program to be involved.
      return (
        hasErrorCode(ctx.logs, "0x1") &&
        involvesProgram(ctx.programIds, TOKEN_PROGRAM_IDS)
      );
    },
    score: (ctx) => {
      let s = 0;
      const tokenProgramInvolved = involvesProgram(
        ctx.programIds,
        TOKEN_PROGRAM_IDS
      );

      if (logsInclude(ctx.logs, "insufficient funds")) s += 0.55;
      if (logsInclude(ctx.logs, "insufficient lamports")) s += 0.3;

      if (hasErrorCode(ctx.logs, "0x1") && tokenProgramInvolved) s += 0.45;
      if (tokenProgramInvolved) s += 0.15;
      if (logsInclude(ctx.logs, "instruction: transfer")) s += 0.12;

      return Math.min(s, 0.98);
    },
    evidence: (ctx) =>
      linesMatching(ctx.logs, [
        ...INSUFFICIENT_WORDING,
        "instruction: transfer",
        "custom program error: 0x1",
      ]),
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
    match: (ctx) =>
      logsIncludeAny(ctx.logs, [
        "insufficient lamports",
        "insufficient funds for rent",
      ]),
    score: (ctx) => {
      let s = 0;
      if (logsInclude(ctx.logs, "insufficient lamports")) s += 0.7;
      if (logsInclude(ctx.logs, "insufficient funds for rent")) s += 0.5;
      if (involvesProgram(ctx.programIds, ["11111111111111111111111111111111"]))
        s += 0.15;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      linesMatching(ctx.logs, [
        "insufficient lamports",
        "insufficient funds for rent",
      ]),
    fix: [
      "Fund the wallet with enough SOL to cover the transaction fee",
      "Check the fee payer account balance",
      "Use `getMinimumBalanceForRentExemption` to calculate required SOL",
    ],
  },
];
