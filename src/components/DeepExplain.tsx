"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Hypothesis, ExplainResponse } from "@/types";

interface DeepExplainProps {
  signature: string;
  primaryCause: Hypothesis;
  rawLogs: string[];
}

export default function DeepExplain({
  signature,
  primaryCause,
  rawLogs,
}: DeepExplainProps) {
  const [explanation, setExplanation] = useState<ExplainResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExplain = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signature, primaryCause, rawLogs }),
      });
      if (!res.ok) throw new Error("Failed to fetch explanation");
      const data = await res.json();
      setExplanation(data);
    } catch {
      setError("Could not generate explanation.");
    } finally {
      setLoading(false);
    }
  };

  if (!explanation) {
    return (
      <div className="rounded-2xl bg-slate/60 border border-soft-border p-5 text-center">
        <p className="text-sm text-muted mb-3">
          Get a deeper explanation of this failure, including debug workflow
          steps and uncertainty assessment.
        </p>
        <button
          onClick={handleExplain}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-accent/10 border border-accent/25 text-accent text-sm font-medium hover:bg-accent/20 transition-all duration-200 disabled:opacity-50"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              Generating…
            </span>
          ) : (
            "Explain deeper"
          )}
        </button>
        {error && <p className="text-xs text-error mt-2">{error}</p>}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl bg-slate border border-accent/20 p-6 space-y-4"
    >
      <p className="micro-label text-accent">Deep Explanation</p>

      <div className="text-sm text-off-white/90 leading-relaxed whitespace-pre-wrap">
        {explanation.explanation}
      </div>

      {explanation.debugSteps.length > 0 && (
        <div>
          <p className="micro-label mb-2">Debug Workflow</p>
          <ol className="space-y-1.5">
            {explanation.debugSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted">
                <span className="text-accent font-mono text-[0.65rem] mt-0.5">
                  {i + 1}.
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="pt-3 border-t border-soft-border">
        <p className="micro-label mb-1">Uncertainty</p>
        <p className="text-xs text-muted italic">{explanation.uncertainty}</p>
      </div>
    </motion.div>
  );
}
