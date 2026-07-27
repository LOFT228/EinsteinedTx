"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TransactionMeta } from "@/types";
import CopyButton from "./CopyButton";

interface EvidenceAccordionProps {
  rawLogs: string[];
  programIds: string[];
  meta: TransactionMeta;
}

export default function EvidenceAccordion({
  rawLogs,
  programIds,
  meta,
}: EvidenceAccordionProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggle = (section: string) =>
    setExpandedSection((prev) => (prev === section ? null : section));

  return (
    <div className="rounded-2xl bg-slate border border-soft-border overflow-hidden">
      <div className="px-6 py-4 border-b border-soft-border">
        <p className="micro-label text-accent">Evidence Panel — Logs & Trace</p>
      </div>

      {/* Transaction metadata */}
      <AccordionItem
        title="Transaction Metadata"
        isOpen={expandedSection === "meta"}
        onToggle={() => toggle("meta")}
      >
        <div className="grid grid-cols-2 gap-3">
          {meta.fee !== undefined && (
            <MetaField label="Fee" value={`${meta.fee} lamports`} />
          )}
          {meta.computeUnitsConsumed !== undefined && (
            <MetaField
              label="Compute Units"
              value={meta.computeUnitsConsumed.toLocaleString()}
            />
          )}
          {meta.instructionCount !== undefined && (
            <MetaField
              label="Instructions"
              value={String(meta.instructionCount)}
            />
          )}
          {meta.recentBlockhash && (
            <MetaField
              label="Blockhash"
              value={meta.recentBlockhash}
              mono
              truncate
            />
          )}
          {meta.err != null && (
            <div className="col-span-2">
              <MetaField
                label="Error Object"
                value={JSON.stringify(meta.err)}
                mono
              />
            </div>
          )}
        </div>
        {meta.signers && meta.signers.length > 0 && (
          <div className="mt-3">
            <p className="micro-label mb-1.5">Signers</p>
            {meta.signers.map((s, i) => (
              <p key={i} className="log-line text-muted text-xs truncate">
                {s}
              </p>
            ))}
          </div>
        )}
      </AccordionItem>

      {/* Program IDs */}
      <AccordionItem
        title={`Program IDs (${programIds.length})`}
        isOpen={expandedSection === "programs"}
        onToggle={() => toggle("programs")}
      >
        <div className="space-y-1">
          {programIds.map((pid, i) => (
            <p key={i} className="log-line text-accent/80 text-xs">
              {pid}
            </p>
          ))}
        </div>
      </AccordionItem>

      {/* Raw logs */}
      <AccordionItem
        title={`Raw Logs (${rawLogs.length} lines)`}
        isOpen={expandedSection === "logs"}
        onToggle={() => toggle("logs")}
        action={
          <CopyButton text={rawLogs.join("\n")} label="Copy logs" />
        }
      >
        <div className="max-h-96 overflow-y-auto space-y-0.5">
          {rawLogs.map((line, i) => {
            const isError =
              line.toLowerCase().includes("failed") ||
              line.toLowerCase().includes("error");
            const isInvoke = line.includes("invoke [");
            const isSuccess = line.includes("success");
            return (
              <div
                key={i}
                className={`log-line px-3 py-1 rounded ${
                  isError
                    ? "bg-error/10 text-error/90"
                    : isInvoke
                    ? "text-accent/70"
                    : isSuccess
                    ? "text-green-400/70"
                    : "text-muted/80"
                }`}
              >
                <span className="text-muted/40 mr-3 select-none text-[0.7rem]">
                  {String(i + 1).padStart(3, " ")}
                </span>
                {line}
              </div>
            );
          })}
          {rawLogs.length === 0 && (
            <p className="text-xs text-muted italic px-3 py-2">
              No logs available
            </p>
          )}
        </div>
      </AccordionItem>
    </div>
  );
}

function AccordionItem({
  title,
  isOpen,
  onToggle,
  action,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-soft-border last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full px-6 py-3.5 flex items-center justify-between hover:bg-ink/30 transition-colors"
      >
        <span className="text-sm text-off-white font-medium">{title}</span>
        <div className="flex items-center gap-2">
          {action && <div onClick={(e) => e.stopPropagation()}>{action}</div>}
          <svg
            className={`w-4 h-4 text-muted transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MetaField({
  label,
  value,
  mono,
  truncate,
}: {
  label: string;
  value: string;
  mono?: boolean;
  truncate?: boolean;
}) {
  return (
    <div>
      <p className="micro-label mb-0.5">{label}</p>
      <p
        className={`text-xs text-off-white ${
          mono ? "font-mono" : ""
        } ${truncate ? "truncate" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
