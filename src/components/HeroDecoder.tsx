"use client";

import { motion } from "framer-motion";

const EXAMPLE_LOGS = [
  'Program TokenkegQ...5DA invoke [1]',
  'Program log: Instruction: Transfer',
  'Program log: Error: insufficient funds',
  'Program TokenkegQ...5DA consumed 4235 of 200000 CU',
  'Program TokenkegQ...5DA failed: custom program error: 0x1',
];

export default function HeroDecoder() {
  return (
    <section className="relative pt-36 pb-24 px-6 overflow-hidden">
      {/* Subtle radial lime glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full bg-accent/[0.06] blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        {/* Left: copy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="micro-label mb-5 text-accent">
            Solana Transaction Forensics
          </p>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] leading-[1.05] tracking-tight mb-7 lowercase">
            decode solana failures
            <br />
            with <span className="text-accent italic">evidence</span>,
            <br />
            not guesswork.
          </h1>
          <p className="text-muted text-lg leading-relaxed max-w-lg mb-8">
            Paste a failed transaction signature and get the most likely reason
            it failed, the instruction where it failed, the program involved,
            the relevant logs, and a fix suggestion.
          </p>

          {/* Trust bullets */}
          <div className="flex flex-wrap gap-3 mb-10">
            {[
              "RPC-sourced data",
              "Rule-based scoring",
              "15+ failure patterns",
              "AI optional",
            ].map((bullet) => (
              <span
                key={bullet}
                className="px-3 py-1.5 rounded-lg bg-slate border border-soft-border text-sm text-muted"
              >
                {bullet}
              </span>
            ))}
          </div>

          {/* CTA */}
          <div className="flex items-center gap-4">
            <a
              href="#decode"
              className="px-6 py-3 rounded-2xl bg-accent hover:bg-accent-bright text-ink font-semibold signal-bloom transition-all duration-200"
            >
              Decode a transaction
            </a>
            <a
              href="#patterns"
              className="px-6 py-3 rounded-2xl border border-soft-border text-muted hover:text-off-white hover:border-accent/30 transition-all duration-200"
            >
              View failure patterns
            </a>
          </div>
        </motion.div>

        {/* Right: animated code card */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative"
        >
          <div className="relative rounded-3xl bg-slate border border-soft-border p-6 scanline overflow-hidden">
            {/* Card header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-error/80" />
                <span className="micro-label text-error">
                  Transaction Failed
                </span>
              </div>
              <span className="text-xs font-mono text-muted">
                5KtPn1...wQ3x
              </span>
            </div>

            {/* Log lines */}
            <div className="space-y-1">
              {EXAMPLE_LOGS.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.15, duration: 0.3 }}
                  className={`log-line px-3 py-1 rounded-lg ${
                    line.includes("failed")
                      ? "bg-error/10 text-error"
                      : line.includes("Error")
                      ? "bg-warning/10 text-warning"
                      : "text-muted"
                  }`}
                >
                  {line}
                </motion.div>
              ))}
            </div>

            {/* Confidence preview */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.3, duration: 0.4 }}
              className="mt-6 pt-4 border-t border-soft-border"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="micro-label">Likely Cause</span>
                <span className="text-xs font-mono text-primary">92%</span>
              </div>
              <p className="text-sm font-medium text-off-white mb-3">
                Insufficient token balance
              </p>
              <div className="w-full h-1.5 rounded-full bg-ink overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "92%" }}
                  transition={{ delay: 1.5, duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full confidence-high"
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
