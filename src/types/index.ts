// ── Core analysis types ──

export type ConfidenceLevel = "high" | "medium" | "low";

export interface Hypothesis {
  label: string;
  confidence: number;
  confidenceLevel: ConfidenceLevel;
  program?: string;
  programId?: string;
  instructionIndex?: number;
  evidence: string[];
  fix: string[];
}

export interface DecodeResult {
  signature: string;
  status: "failed" | "success" | "not-found";
  slot?: number;
  blockTime?: number;
  primaryCause: Hypothesis | null;
  alternatives: Hypothesis[];
  rawLogs: string[];
  programIds: string[];
  meta: TransactionMeta;
}

export interface TransactionMeta {
  fee?: number;
  computeUnitsConsumed?: number;
  err?: unknown;
  signers?: string[];
  recentBlockhash?: string;
  instructionCount?: number;
}

// ── Rule engine types ──

export interface RuleContext {
  logs: string[];
  err: unknown;
  programIds: string[];
  instructions: InstructionInfo[];
  accountKeys: string[];
  meta: TransactionMeta;
}

export interface InstructionInfo {
  programId: string;
  programName?: string;
  data?: string;
  accounts?: string[];
  index: number;
}

export interface Rule {
  id: string;
  label: string;
  category: ErrorCategory;
  programScope?: string[];
  match: (ctx: RuleContext) => boolean;
  score: (ctx: RuleContext) => number;
  evidence: (ctx: RuleContext) => string[];
  fix: string[];
}

export type ErrorCategory =
  | "token-balance"
  | "account-init"
  | "signer-authority"
  | "expired-transaction"
  | "slippage"
  | "program-constraint"
  | "invalid-instruction"
  | "missing-account"
  | "compute-budget"
  | "custom-program-error";

// ── Pattern library types ──

export interface FailurePattern {
  id: string;
  name: string;
  category: ErrorCategory;
  description: string;
  typicalLogFragments: string[];
  likelyPrograms: string[];
  fixSummary: string;
  confidenceRange: [number, number];
}

// ── UI state types ──

export type AnalysisState =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "not-found";

export interface AnalysisConfig {
  deterministicOnly: boolean;
  includeAI: boolean;
  rpcEndpoint: string;
}

// ── API types ──

export interface DecodeResponse {
  success: boolean;
  data?: DecodeResult;
  error?: string;
}

export interface PatternsResponse {
  patterns: FailurePattern[];
}

export interface ExplainRequest {
  signature: string;
  primaryCause: Hypothesis;
  rawLogs: string[];
}

export interface ExplainResponse {
  explanation: string;
  debugSteps: string[];
  uncertainty: string;
}
