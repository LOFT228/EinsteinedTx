"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type {
  DecodeResult,
  AnalysisState,
  AnalysisConfig,
  FailurePattern,
} from "@/types";
import Navbar from "@/components/Navbar";
import HeroDecoder from "@/components/HeroDecoder";
import TxInputPanel from "@/components/TxInputPanel";
import ResultVerdictCard from "@/components/ResultVerdictCard";
import AlternativeHypotheses from "@/components/AlternativeHypotheses";
import EvidenceAccordion from "@/components/EvidenceAccordion";
import FixSuggestionCard from "@/components/FixSuggestionCard";
import DeepExplain from "@/components/DeepExplain";
import PatternCard from "@/components/PatternCard";
import StatusBadge from "@/components/StatusBadge";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import FooterStatus from "@/components/FooterStatus";
import { failurePatterns } from "@/data/patterns";

export default function Home() {
  const [state, setState] = useState<AnalysisState>("idle");
  const [result, setResult] = useState<DecodeResult | null>(null);
  const [error, setError] = useState<string>("");
  const [includeAI, setIncludeAI] = useState(false);

  const handleAnalyze = useCallback(
    async (signature: string, config: AnalysisConfig) => {
      setState("loading");
      setResult(null);
      setError("");
      setIncludeAI(config.includeAI);

      try {
        const rpcParam = encodeURIComponent(config.rpcEndpoint);
        const res = await fetch(
          `/api/decode/${encodeURIComponent(signature)}?rpc=${rpcParam}`
        );
        const json = await res.json();

        if (!res.ok || !json.success) {
          if (res.status === 404) {
            setState("not-found");
            setError("No transaction found for this signature.");
          } else {
            setState("error");
            setError(json.error || "Failed to decode transaction.");
          }
          return;
        }

        setResult(json.data);
        setState("success");
      } catch {
        setState("error");
        setError("Network error. Could not reach the analysis API.");
      }
    },
    []
  );

  return (
    <>
      <Navbar />

      {/* Hero */}
      <HeroDecoder />

      {/* ─── Decode Workspace ─── */}
      <section id="decode" className="max-w-7xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="micro-label text-accent mb-2">Decode Workspace</p>
          <h2 className="font-display text-3xl mb-8">Main Workbench</h2>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left: Input */}
          <div className="lg:col-span-2">
            <TxInputPanel
              onAnalyze={handleAnalyze}
              isLoading={state === "loading"}
            />
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-3 space-y-6">
            <AnimatePresence mode="wait">
              {state === "idle" && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <EmptyState />
                </motion.div>
              )}

              {state === "loading" && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <LoadingSkeleton />
                </motion.div>
              )}

              {state === "not-found" && (
                <motion.div
                  key="not-found"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <ErrorState message="No transaction found." />
                </motion.div>
              )}

              {state === "error" && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <ErrorState message={error} />
                </motion.div>
              )}

              {state === "success" && result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* Status */}
                  <div className="flex items-center gap-3">
                    <StatusBadge status={result.status} />
                    <span className="text-xs font-mono text-muted truncate max-w-[300px]">
                      {result.signature}
                    </span>
                    {result.slot && (
                      <span className="text-xs text-muted">
                        Slot {result.slot.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Verdict */}
                  {result.primaryCause ? (
                    <>
                      <ResultVerdictCard hypothesis={result.primaryCause} />
                      <FixSuggestionCard fixes={result.primaryCause.fix} />
                      <AlternativeHypotheses
                        alternatives={result.alternatives}
                      />

                      {/* Deep Explain (optional AI layer) */}
                      {includeAI && (
                        <DeepExplain
                          signature={result.signature}
                          primaryCause={result.primaryCause}
                          rawLogs={result.rawLogs}
                        />
                      )}
                    </>
                  ) : result.status === "success" ? (
                    <div className="rounded-2xl bg-green-500/5 border border-green-500/20 p-6 text-center">
                      <p className="text-lg font-medium text-green-400 mb-1">
                        Transaction Succeeded
                      </p>
                      <p className="text-sm text-muted">
                        This transaction did not fail. No diagnosis needed.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-warning/5 border border-warning/20 p-6 text-center">
                      <p className="text-lg font-medium text-warning mb-1">
                        No matching pattern found
                      </p>
                      <p className="text-sm text-muted">
                        The transaction failed, but the current rules do not
                        recognize this failure pattern. Check the raw logs below.
                      </p>
                    </div>
                  )}

                  {/* Evidence Panel */}
                  <EvidenceAccordion
                    rawLogs={result.rawLogs}
                    programIds={result.programIds}
                    meta={result.meta}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ─── Pattern Library ─── */}
      <section id="patterns" className="max-w-7xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="micro-label text-accent mb-2">Failure Atlas</p>
          <h2 className="font-display text-3xl mb-2">Pattern Library</h2>
          <p className="text-sm text-muted mb-8 max-w-lg">
            Common Solana transaction failure patterns recognized by EinstainedTX.
            Each pattern includes typical log fragments, likely programs, and fix
            guidance.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {failurePatterns.map((pattern: FailurePattern, i: number) => (
            <motion.div
              key={pattern.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <PatternCard pattern={pattern} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <FooterStatus />
    </>
  );
}
