import type { Rule } from "@/types";

export const customProgramErrorRules: Rule[] = [
  {
    id: "custom-program-error-generic",
    label: "Custom program error",
    category: "custom-program-error",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return logs.includes("custom program error:");
    },
    score: (ctx) => {
      // Low base score since this is a fallback
      let s = 0.3;
      const logs = ctx.logs.join("\n").toLowerCase();
      // Count how many custom errors
      const matches = logs.match(/custom program error: 0x[0-9a-f]+/gi);
      if (matches && matches.length > 0) s += 0.1;
      return Math.min(s, 0.5);
    },
    evidence: (ctx) =>
      ctx.logs.filter((l) =>
        l.toLowerCase().includes("custom program error:")
      ),
    fix: [
      "Look up the hex error code in the program's source code or IDL",
      "Check program documentation for the specific error enum",
      "If using Anchor, decode with `anchor idl parse` or check the errors section",
      "The same error code may mean different things in different programs — always check the program context",
    ],
  },
  {
    id: "program-error-with-log-hint",
    label: "Program failed with logged message",
    category: "custom-program-error",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("program log: error:") ||
        logs.includes("program log: panicked") ||
        logs.includes("program log: anchorerror")
      );
    },
    score: (ctx) => {
      let s = 0.35;
      const logs = ctx.logs.join("\n").toLowerCase();
      if (logs.includes("anchorerror")) s += 0.25;
      if (logs.includes("panicked")) s += 0.2;
      if (logs.includes("program log: error:")) s += 0.15;
      return Math.min(s, 0.7);
    },
    evidence: (ctx) =>
      ctx.logs.filter(
        (l) =>
          l.toLowerCase().includes("program log: error") ||
          l.toLowerCase().includes("panicked") ||
          l.toLowerCase().includes("anchorerror")
      ),
    fix: [
      "Read the logged error message carefully — it often contains the specific reason",
      "Search for the error message text in the program source code",
      "If AnchorError, check the error code against the IDL's error enum",
    ],
  },
];
