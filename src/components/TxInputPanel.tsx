"use client";

import { useState } from "react";
import type { AnalysisConfig } from "@/types";

interface TxInputPanelProps {
  onAnalyze: (signature: string, config: AnalysisConfig) => void;
  isLoading: boolean;
}

const RPC_OPTIONS = [
  { label: "Mainnet", value: "https://solana-rpc.publicnode.com" },
  { label: "Mainnet (Solana Labs)", value: "https://api.mainnet-beta.solana.com" },
  { label: "Devnet", value: "https://api.devnet.solana.com" },
  { label: "Custom", value: "custom" },
];

export default function TxInputPanel({
  onAnalyze,
  isLoading,
}: TxInputPanelProps) {
  const [signature, setSignature] = useState("");
  const [selectedRpc, setSelectedRpc] = useState(RPC_OPTIONS[0].value);
  const [customRpc, setCustomRpc] = useState("");
  const [deterministicOnly, setDeterministicOnly] = useState(true);
  const [includeAI, setIncludeAI] = useState(false);

  const rpcEndpoint =
    selectedRpc === "custom" ? customRpc : selectedRpc;

  const isValid = signature.trim().length >= 80 && rpcEndpoint.length > 0;

  const handleSubmit = () => {
    if (!isValid || isLoading) return;
    onAnalyze(signature.trim(), {
      deterministicOnly,
      includeAI,
      rpcEndpoint,
    });
  };

  return (
    <div className="rounded-2xl bg-slate border border-soft-border p-6 space-y-5">
      <div>
        <label className="micro-label block mb-2">Transaction Signature</label>
        <input
          type="text"
          value={signature}
          onChange={(e) => setSignature(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="Paste a failed transaction signature…"
          className="w-full px-4 py-3 rounded-xl bg-ink border border-soft-border text-off-white font-mono text-sm placeholder:text-muted/50 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/25 transition-all"
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      {/* RPC Selector */}
      <div>
        <label className="micro-label block mb-2">RPC Provider</label>
        <div className="flex flex-wrap gap-2">
          {RPC_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelectedRpc(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedRpc === opt.value
                  ? "bg-accent/15 text-accent border border-accent/40"
                  : "bg-ink border border-soft-border text-muted hover:text-off-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {selectedRpc === "custom" && (
          <input
            type="text"
            value={customRpc}
            onChange={(e) => setCustomRpc(e.target.value)}
            placeholder="https://your-rpc-endpoint.com"
            className="mt-2 w-full px-4 py-2.5 rounded-xl bg-ink border border-soft-border text-off-white font-mono text-xs placeholder:text-muted/50 focus:outline-none focus:border-accent/50 transition-all"
          />
        )}
      </div>

      {/* Toggles */}
      <div className="flex items-center gap-6">
        <Toggle
          label="Deterministic only"
          checked={deterministicOnly}
          onChange={setDeterministicOnly}
        />
        <Toggle
          label="Include AI explanation"
          checked={includeAI}
          onChange={(v) => {
            setIncludeAI(v);
            if (v) setDeterministicOnly(false);
          }}
        />
      </div>

      {/* Analyze button */}
      <button
        onClick={handleSubmit}
        disabled={!isValid || isLoading}
        className={`w-full py-3.5 rounded-2xl font-semibold text-sm transition-all duration-200 ${
          isValid && !isLoading
            ? "bg-accent hover:bg-accent-bright text-ink signal-bloom cursor-pointer"
            : "bg-slate border border-soft-border text-muted cursor-not-allowed"
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin" />
            Analyzing failure…
          </span>
        ) : (
          "Analyze failure"
        )}
      </button>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
          checked ? "bg-accent" : "bg-ink border border-soft-border"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform duration-200 ${
            checked ? "translate-x-4 bg-ink" : "translate-x-0 bg-white"
          }`}
        />
      </button>
      <span className="text-xs text-muted">{label}</span>
    </label>
  );
}
