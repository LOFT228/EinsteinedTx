"use client";

import { motion } from "framer-motion";
import type { Hypothesis } from "@/types";
import ConfidenceMeter from "./ConfidenceMeter";
import CopyButton from "./CopyButton";

interface ResultVerdictCardProps {
  hypothesis: Hypothesis;
}

export default function ResultVerdictCard({
  hypothesis,
}: ResultVerdictCardProps) {
  const borderColor =
    hypothesis.confidenceLevel === "high"
      ? "border-primary/40"
      : hypothesis.confidenceLevel === "medium"
      ? "border-warning/40"
      : "border-muted/40";

  const verdictText = [
    `Likely cause: ${hypothesis.label}`,
    `Confidence: ${Math.round(hypothesis.confidence * 100)}%`,
    hypothesis.program ? `Program: ${hypothesis.program}` : "",
    hypothesis.instructionIndex !== undefined
      ? `Instruction: #${hypothesis.instructionIndex}`
      : "",
    "",
    "Evidence:",
    ...hypothesis.evidence,
    "",
    "Suggested fixes:",
    ...hypothesis.fix.map((f, i) => `${i + 1}. ${f}`),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-2xl bg-slate border ${borderColor} p-6 space-y-4`}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="micro-label text-accent mb-1">Primary Cause</p>
          <h3 className="font-display text-2xl text-off-white leading-tight">
            {hypothesis.label}
          </h3>
        </div>
        <CopyButton text={verdictText} />
      </div>

      {/* Confidence */}
      <ConfidenceMeter
        value={hypothesis.confidence}
        level={hypothesis.confidenceLevel}
      />

      {/* Meta row */}
      <div className="flex flex-wrap gap-3">
        {hypothesis.program && (
          <span className="px-3 py-1 rounded-lg bg-ink border border-soft-border text-xs font-mono text-accent">
            {hypothesis.program}
          </span>
        )}
        {hypothesis.instructionIndex !== undefined && (
          <span className="px-3 py-1 rounded-lg bg-ink border border-soft-border text-xs font-mono text-muted">
            Instruction #{hypothesis.instructionIndex}
          </span>
        )}
        {hypothesis.programId && (
          <span className="px-3 py-1 rounded-lg bg-ink border border-soft-border text-xs font-mono text-muted truncate max-w-[200px]">
            {hypothesis.programId}
          </span>
        )}
      </div>

      {/* Evidence */}
      <div>
        <p className="micro-label mb-2">Evidence</p>
        <div className="space-y-1">
          {hypothesis.evidence.map((ev, i) => (
            <div
              key={i}
              className="log-line px-3 py-1.5 rounded-lg bg-ink/50 text-warning/90"
            >
              {ev}
            </div>
          ))}
          {hypothesis.evidence.length === 0 && (
            <p className="text-xs text-muted italic">
              No specific log fragments matched
            </p>
          )}
        </div>
      </div>

      {/* Fix suggestions */}
      <div>
        <p className="micro-label mb-2">Suggested Fix</p>
        <ul className="space-y-1.5">
          {hypothesis.fix.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted">
              <span className="text-primary font-mono text-xs mt-0.5">
                {i + 1}.
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
