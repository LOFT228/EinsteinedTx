import type { Rule } from "@/types";

export const missingAccountRules: Rule[] = [
  {
    id: "missing-account",
    label: "Missing or incorrect account in instruction",
    category: "missing-account",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("not enough account keys") ||
        logs.includes("an account required by the instruction is missing") ||
        logs.includes("invalid account data for instruction")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("not enough account keys")) s += 0.8;
      if (logs.includes("account required by the instruction is missing"))
        s += 0.8;
      if (logs.includes("invalid account data for instruction")) s += 0.6;
      return Math.min(s, 0.92);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("not enough account") ||
          l.toLowerCase().includes("account required") ||
          l.toLowerCase().includes("invalid account data")
      ),
    fix: [
      "Verify all required accounts are included in the instruction",
      "Check the order of accounts matches the program's expectation",
      "Ensure derived PDAs are correct (seeds + bump)",
      "Use `anchor build` and regenerate the client if using Anchor",
    ],
  },
  {
    id: "account-not-rent-exempt",
    label: "Account not rent exempt",
    category: "missing-account",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("not rent exempt") ||
        logs.includes("insufficient funds for rent")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("not rent exempt")) s += 0.8;
      if (logs.includes("insufficient funds for rent")) s += 0.7;
      return Math.min(s, 0.9);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("rent exempt") ||
          l.toLowerCase().includes("rent")
      ),
    fix: [
      "Allocate enough lamports for rent exemption when creating the account",
      "Use `getMinimumBalanceForRentExemption` to calculate the required balance",
      "Increase the SOL transferred during account creation",
    ],
  },
];
