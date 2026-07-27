import type { Rule } from "@/types";
import {
  hasErrorCode,
  logsInclude,
  logsIncludeAny,
  linesMatching,
  involvesProgram,
  TOKEN_PROGRAM_IDS,
} from "./utils";

export const signerAuthorityRules: Rule[] = [
  {
    id: "missing-signer",
    label: "Missing required signer",
    category: "signer-authority",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("missing required signature") ||
        logs.includes("signature verification failed") ||
        logs.includes("missing signer")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("missing required signature")) s += 0.8;
      if (logs.includes("signature verification failed")) s += 0.6;
      if (logs.includes("missing signer")) s += 0.5;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("missing required signature") ||
          l.toLowerCase().includes("signature verification") ||
          l.toLowerCase().includes("missing signer")
      ),
    fix: [
      "Ensure all required signers have signed the transaction",
      "Check if the correct keypair is being used as the authority",
      "Verify that multisig thresholds are met if using multisig",
    ],
  },
  {
    id: "owner-mismatch",
    label: "Account owner mismatch",
    category: "signer-authority",
    match: (ctx) => {
      if (
        logsIncludeAny(ctx.logs, [
          "owner does not match",
          "provided owner is not allowed",
        ])
      )
        return true;

      // SPL Token 0x4 is OwnerMismatch — only meaningful in scope.
      return (
        hasErrorCode(ctx.logs, "0x4") &&
        involvesProgram(ctx.programIds, TOKEN_PROGRAM_IDS)
      );
    },
    score: (ctx) => {
      let s = 0;
      if (logsInclude(ctx.logs, "owner does not match")) s += 0.7;
      if (logsInclude(ctx.logs, "provided owner is not allowed")) s += 0.6;
      if (
        hasErrorCode(ctx.logs, "0x4") &&
        involvesProgram(ctx.programIds, TOKEN_PROGRAM_IDS)
      )
        s += 0.45;
      return Math.min(s, 0.92);
    },
    evidence: (ctx) =>
      linesMatching(ctx.logs, ["owner", "custom program error: 0x4"]),
    fix: [
      "Verify the account is owned by the expected program",
      "Check that the token account owner matches the wallet",
      "Ensure you're passing the correct authority pubkey",
    ],
  },
];
