import type { Rule } from "@/types";
import {
  hasErrorCode,
  logsInclude,
  logsIncludeAny,
  linesMatching,
  involvesProgram,
  TOKEN_PROGRAM_IDS,
} from "./utils";

export const accountInitRules: Rule[] = [
  {
    id: "account-not-initialized",
    label: "Account not initialized",
    category: "account-init",
    programScope: ["SPL Token", "Token-2022"],
    match: (ctx) => {
      if (
        logsIncludeAny(ctx.logs, [
          "account not initialized",
          "uninitialized account",
        ])
      )
        return true;

      // SPL Token 0x3 is UninitializedState — only meaningful in scope.
      return (
        hasErrorCode(ctx.logs, "0x3") &&
        involvesProgram(ctx.programIds, TOKEN_PROGRAM_IDS)
      );
    },
    score: (ctx) => {
      let s = 0;
      if (logsInclude(ctx.logs, "account not initialized")) s += 0.6;
      if (
        hasErrorCode(ctx.logs, "0x3") &&
        involvesProgram(ctx.programIds, TOKEN_PROGRAM_IDS)
      )
        s += 0.5;
      if (logsInclude(ctx.logs, "uninitialized")) s += 0.2;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      linesMatching(ctx.logs, [
        "not initialized",
        "uninitialized",
        "custom program error: 0x3",
      ]),
    fix: [
      "Initialize the token account before use",
      "Create the Associated Token Account using `createAssociatedTokenAccountInstruction`",
      "Ensure the account is created in a prior instruction within the same transaction",
    ],
  },
  {
    id: "invalid-ata",
    label: "Invalid associated token account",
    category: "account-init",
    programScope: ["Associated Token Account Program"],
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("an account with the same address already exists") ||
        (logs.includes("error processing instruction") &&
          logs.includes("associated_token_account"))
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("already exists")) s += 0.5;
      if (logs.includes("associated_token")) s += 0.3;
      return Math.min(s, 0.9);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("already exists") ||
          l.toLowerCase().includes("associated_token")
      ),
    fix: [
      "Check if the ATA already exists before calling create",
      "Use `getOrCreateAssociatedTokenAccount` instead of `createAssociatedTokenAccount`",
      "Use `createAssociatedTokenAccountIdempotent` for safe creation",
    ],
  },
];
