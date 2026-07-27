"use client";

import { motion } from "framer-motion";
import type { ConfidenceLevel } from "@/types";

interface ConfidenceMeterProps {
  value: number; // 0-1
  level: ConfidenceLevel;
}

export default function ConfidenceMeter({ value, level }: ConfidenceMeterProps) {
  const pct = Math.round(value * 100);

  const barClass =
    level === "high"
      ? "confidence-high"
      : level === "medium"
      ? "confidence-medium"
      : "confidence-low";

  const labelColor =
    level === "high"
      ? "text-primary"
      : level === "medium"
      ? "text-warning"
      : "text-error";

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="micro-label">Confidence</span>
        <span className={`text-sm font-mono font-semibold ${labelColor}`}>
          {pct}%
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-ink overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className={`h-full rounded-full ${barClass}`}
        />
      </div>
      <p className="text-[0.65rem] text-muted mt-1 capitalize">{level} confidence</p>
    </div>
  );
}
