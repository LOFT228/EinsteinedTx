import type { Rule } from "@/types";
import { extractCustomErrorCode, describeAnchorErrorCode } from "./utils";

export const customProgramErrorRules: Rule[] = [
  {
    id: "custom-program-error-generic",
    label: "Custom program error",
    category: "custom-program-error",
    match: (ctx) => {
      const logs = ctx.logs.join("\n").toLowerCase();
      return (
        logs.includes("custom program error:") ||
        extractCustomErrorCode(ctx.err) !== null
      );
    },
    score: (ctx) => {
      // Deliberately capped low: this is the fallback when no specific rule
      // recognizes the failure. Claiming more would be dishonest.
      let s = 0.3;
      const logs = ctx.logs.join("\n").toLowerCase();
      const matches = logs.match(/custom program error: 0x[0-9a-f]+/gi);
      if (matches && matches.length > 0) s += 0.1;
      // Note: decoding the numeric code adds *information*, not *certainty* —
      // the error's meaning is still unknown without the program's IDL. It must
      // not raise the score, or this fallback would masquerade as a diagnosis.
      return Math.min(s, 0.5);
    },
    evidence: (ctx) => {
      const lines = ctx.logs.filter((l) =>
        l.toLowerCase().includes("custom program error:")
      );

      // Surface the decimal code and its Anchor classification, which the raw
      // hex in the logs does not make obvious.
      const code = extractCustomErrorCode(ctx.err);
      if (code !== null) {
        lines.push(`Decoded error code: ${code} (0x${code.toString(16)})`);
        const anchorHint = describeAnchorErrorCode(code);
        if (anchorHint) lines.push(anchorHint);
      }

      return lines;
    },
    fix: [
      "Look up the hex error code in the program's source code or IDL",
      "If the code is 6000 or above, it is an Anchor user-defined error — subtract 6000 to get its position in the program's #[error_code] enum",
      "Fetch the program's IDL: `anchor idl fetch <programId> --provider.cluster mainnet`",
      "The same error code means different things in different programs — always check which program failed",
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
