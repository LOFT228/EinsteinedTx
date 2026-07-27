"use client";

import { motion } from "framer-motion";
import type { Hypothesis } from "@/types";

interface FixSuggestionCardProps {
  fixes: string[];
  hypothesis?: Hypothesis;
}

export default function FixSuggestionCard({ fixes }: FixSuggestionCardProps) {
  if (fixes.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="rounded-2xl bg-primary/5 border border-primary/20 p-5 space-y-3"
    >
      <p className="micro-label text-primary">Suggested Fix</p>
      <ol className="space-y-2">
        {fixes.map((fix, i) => (
          <li
            key={i}
            className="flex items-start gap-3 text-sm text-off-white/90"
          >
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center text-xs font-mono text-primary">
              {i + 1}
            </span>
            {fix}
          </li>
        ))}
      </ol>
    </motion.div>
  );
}
