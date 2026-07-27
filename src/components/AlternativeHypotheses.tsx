"use client";

import { motion } from "framer-motion";
import type { Hypothesis } from "@/types";
import ConfidenceMeter from "./ConfidenceMeter";

interface AlternativeHypothesesProps {
  alternatives: Hypothesis[];
}

export default function AlternativeHypotheses({
  alternatives,
}: AlternativeHypothesesProps) {
  if (alternatives.length === 0) return null;

  return (
    <div className="space-y-3">
      <p className="micro-label">Alternative Hypotheses</p>
      {alternatives.map((alt, i) => (
        <motion.div
          key={alt.label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 * i, duration: 0.3 }}
          className="rounded-2xl bg-slate/60 border border-soft-border p-4 space-y-3"
        >
          <div className="flex items-start justify-between">
            <h4 className="text-sm font-medium text-off-white">{alt.label}</h4>
            {alt.program && (
              <span className="text-xs font-mono text-muted">{alt.program}</span>
            )}
          </div>
          <ConfidenceMeter value={alt.confidence} level={alt.confidenceLevel} />
          {alt.evidence.length > 0 && (
            <div className="space-y-1">
              {alt.evidence.slice(0, 2).map((ev, j) => (
                <p key={j} className="log-line text-muted/80 text-xs truncate">
                  {ev}
                </p>
              ))}
            </div>
          )}
          <div className="space-y-1">
            {alt.fix.slice(0, 2).map((f, j) => (
              <p key={j} className="text-xs text-muted">
                → {f}
              </p>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
