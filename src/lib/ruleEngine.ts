import type { Rule, RuleContext, Hypothesis, ConfidenceLevel } from "@/types";

function getConfidenceLevel(score: number): ConfidenceLevel {
  if (score >= 0.75) return "high";
  if (score >= 0.45) return "medium";
  return "low";
}

export function runRuleEngine(
  rules: Rule[],
  ctx: RuleContext
): { primary: Hypothesis | null; alternatives: Hypothesis[] } {
  const matches: Hypothesis[] = [];

  for (const rule of rules) {
    try {
      if (!rule.match(ctx)) continue;

      const score = Math.min(1, Math.max(0, rule.score(ctx)));
      if (score <= 0) continue;

      const evidence = rule.evidence(ctx);
      const programName = rule.programScope?.[0];

      matches.push({
        label: rule.label,
        confidence: Math.round(score * 100) / 100,
        confidenceLevel: getConfidenceLevel(score),
        program: programName,
        evidence,
        fix: rule.fix,
      });
    } catch {
      // Rule execution failed — skip silently
    }
  }

  // Sort by confidence descending
  matches.sort((a, b) => b.confidence - a.confidence);

  if (matches.length === 0) {
    return { primary: null, alternatives: [] };
  }

  const [primary, ...alternatives] = matches;
  return { primary, alternatives };
}
