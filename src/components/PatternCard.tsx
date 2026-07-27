"use client";

import type { FailurePattern } from "@/types";

interface PatternCardProps {
  pattern: FailurePattern;
}

const CATEGORY_COLORS: Record<string, string> = {
  "token-balance": "text-error",
  "account-init": "text-warning",
  "signer-authority": "text-primary",
  "expired-transaction": "text-muted",
  slippage: "text-accent",
  "program-constraint": "text-primary",
  "invalid-instruction": "text-warning",
  "missing-account": "text-error",
  "compute-budget": "text-accent",
  "custom-program-error": "text-muted",
};

export default function PatternCard({ pattern }: PatternCardProps) {
  const catColor = CATEGORY_COLORS[pattern.category] ?? "text-muted";

  return (
    <div className="rounded-2xl bg-slate border border-soft-border p-5 hover:border-accent/25 hover:bg-slate-2 transition-all duration-200 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-display text-lg text-off-white leading-snug">
          {pattern.name}
        </h4>
        <span className={`micro-label whitespace-nowrap ${catColor}`}>
          {pattern.category.replace(/-/g, " ")}
        </span>
      </div>

      <p className="text-xs text-muted leading-relaxed">
        {pattern.description}
      </p>

      {/* Typical log fragments */}
      <div className="space-y-1">
        {pattern.typicalLogFragments.slice(0, 3).map((frag, i) => (
          <p key={i} className="log-line text-warning/70 text-[0.7rem]">
            {frag}
          </p>
        ))}
      </div>

      {/* Programs */}
      {pattern.likelyPrograms.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {pattern.likelyPrograms.map((prog) => (
            <span
              key={prog}
              className="px-2 py-0.5 rounded text-[0.65rem] font-mono bg-ink border border-soft-border text-accent/70"
            >
              {prog}
            </span>
          ))}
        </div>
      )}

      {/* Fix summary */}
      <p className="text-xs text-muted/80">
        <span className="text-accent mr-1">Fix:</span>
        {pattern.fixSummary}
      </p>

      {/* Confidence range */}
      <div className="flex items-center gap-2">
        <span className="micro-label">Confidence range</span>
        <span className="text-xs font-mono text-muted">
          {Math.round(pattern.confidenceRange[0] * 100)}% –{" "}
          {Math.round(pattern.confidenceRange[1] * 100)}%
        </span>
      </div>
    </div>
  );
}
