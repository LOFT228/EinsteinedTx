import type { Rule } from "@/types";

export const computeBudgetRules: Rule[] = [
  {
    id: "compute-budget-exceeded",
    label: "Compute budget exceeded",
    category: "compute-budget",
    programScope: ["Compute Budget Program"],
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("exceeded maximum number of instructions") ||
        logs.includes("computational budget exceeded") ||
        logs.includes("exceeded cus meter") ||
        logs.includes("program failed to complete")
      );
    },
    score: (ctx) => {
      let s = 0;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("computational budget exceeded")) s += 0.8;
      if (logs.includes("exceeded cus meter")) s += 0.75;
      if (logs.includes("program failed to complete")) s += 0.5;
      if (logs.includes("exceeded maximum number of instructions")) s += 0.6;
      return Math.min(s, 0.92);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("exceeded") ||
          l.toLowerCase().includes("computational budget") ||
          l.toLowerCase().includes("program failed to complete")
      ),
    fix: [
      "Request more compute units with `ComputeBudgetProgram.setComputeUnitLimit`",
      "Optimize the on-chain program to use fewer CUs",
      "Split the operation across multiple transactions if possible",
      "Set compute unit limit to 400,000 or 600,000 for complex operations",
    ],
  },
  {
    id: "priority-fee-too-low",
    label: "Transaction likely dropped (priority fee too low)",
    category: "compute-budget",
    match: (ctx) => {
      // This is a heuristic — no logs but tx didn't land
      return false; // Only match if we can detect this in future
    },
    score: () => 0,
    evidence: () => [],
    fix: [
      "Add a priority fee with `ComputeBudgetProgram.setComputeUnitPrice`",
      "Use recent priority fee estimates from `getRecentPrioritizationFees`",
    ],
  },
];
