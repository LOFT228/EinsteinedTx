import type { Rule } from "@/types";
import { hasErrorCode } from "./utils";

export const programConstraintRules: Rule[] = [
  {
    id: "anchor-constraint-violation",
    label: "Program constraint violation (Anchor)",
    category: "program-constraint",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("constraint was violated") ||
        logs.includes("a has_one constraint was violated") ||
        logs.includes("a raw constraint was violated") ||
        hasErrorCode(ctx.logs, "0x7d") ||
        logs.includes("error code: constraintraw") ||
        logs.includes("error code: constrainthasone")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("constraint was violated")) s += 0.7;
      if (logs.includes("has_one constraint")) s += 0.7;
      if (logs.includes("raw constraint")) s += 0.65;
      if (hasErrorCode(ctx.logs, "0x7d")) s += 0.5;
      if (logs.includes("constraintraw") || logs.includes("constrainthasone"))
        s += 0.6;
      return Math.min(s, 0.95);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("constraint") ||
          l.toLowerCase().includes("0x7d")
      ),
    fix: [
      "Check that all account constraints in the program are satisfied",
      "Verify has_one relationships are correct (e.g., authority matches)",
      "Review Anchor account validation macros in the program source",
      "Ensure the account data matches what the program expects",
    ],
  },
  {
    id: "account-discriminator-mismatch",
    label: "Account discriminator mismatch",
    category: "program-constraint",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("account discriminator mismatch") ||
        logs.includes("accountdiscriminatormismatch") ||
        hasErrorCode(ctx.logs, "0xbbf")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("discriminator mismatch")) s += 0.8;
      if (hasErrorCode(ctx.logs, "0xbbf")) s += 0.6;
      return Math.min(s, 0.92);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("discriminator") ||
          l.toLowerCase().includes("0xbbf")
      ),
    fix: [
      "Ensure the correct account type is being passed to the instruction",
      "Verify the account was created by the expected program",
      "Check if the IDL is in sync with the deployed program version",
    ],
  },
];
