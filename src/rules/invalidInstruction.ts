import type { Rule } from "@/types";
import { hasErrorCode } from "./utils";

export const invalidInstructionRules: Rule[] = [
  {
    id: "invalid-instruction-data",
    label: "Invalid instruction data",
    category: "invalid-instruction",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("invalid instruction data") ||
        logs.includes("failed to deserialize") ||
        logs.includes("instruction data too small") ||
        hasErrorCode(ctx.logs, "0x66")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("invalid instruction data")) s += 0.75;
      if (logs.includes("failed to deserialize")) s += 0.7;
      if (logs.includes("instruction data too small")) s += 0.65;
      if (hasErrorCode(ctx.logs, "0x66")) s += 0.45;
      return Math.min(s, 0.92);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("invalid instruction") ||
          l.toLowerCase().includes("deserialize") ||
          l.toLowerCase().includes("data too small")
      ),
    fix: [
      "Check the instruction data encoding matches the program's expected format",
      "Verify you're using the correct IDL/program version",
      "Ensure borsh or anchor serialization matches the on-chain program",
      "Double-check enum variant indices if using Anchor instructions",
    ],
  },
  {
    id: "invalid-program-id",
    label: "Invalid program ID",
    category: "invalid-instruction",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("incorrect program id") ||
        logs.includes("invalid program id") ||
        logs.includes("program id mismatch")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("incorrect program id")) s += 0.8;
      if (logs.includes("invalid program id")) s += 0.75;
      return Math.min(s, 0.9);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("program id")
      ),
    fix: [
      "Verify the program ID matches the deployed program address",
      "Check you're using the correct cluster (devnet vs mainnet)",
      "Ensure the program is deployed and executable",
    ],
  },
];
