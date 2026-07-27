import { Connection, type ParsedTransactionWithMeta } from "@solana/web3.js";
import type {
  DecodeResult,
  TransactionMeta,
  InstructionInfo,
  RuleContext,
} from "@/types";
import { runRuleEngine } from "./ruleEngine";
import { allRules } from "@/rules";
import { resolveProgramName } from "./programRegistry";

const PUBLIC_FALLBACK_RPC = "https://api.mainnet-beta.solana.com";

/**
 * Server-side RPC endpoint.
 * Set SOLANA_RPC_URL (e.g. a Helius/QuickNode URL with an API key) in the
 * deployment environment. It is read server-side only and is never exposed to
 * the client. Falls back to the rate-limited public endpoint when unset.
 */
function getDefaultRpc(): string {
  return process.env.SOLANA_RPC_URL || PUBLIC_FALLBACK_RPC;
}

export function getConnection(endpoint?: string): Connection {
  return new Connection(endpoint || getDefaultRpc(), "confirmed");
}

export async function fetchAndDecode(
  signature: string,
  rpcEndpoint?: string
): Promise<DecodeResult> {
  const connection = getConnection(rpcEndpoint);

  let tx: ParsedTransactionWithMeta | null;
  try {
    tx = await connection.getParsedTransaction(signature, {
      maxSupportedTransactionVersion: 0,
    });
  } catch {
    return makeNotFound(signature);
  }

  if (!tx) {
    return makeNotFound(signature);
  }

  const logs = tx.meta?.logMessages ?? [];
  const err = tx.meta?.err ?? null;
  const fee = tx.meta?.fee;
  const computeUnitsConsumed = tx.meta?.computeUnitsConsumed;
  const slot = tx.slot;
  const blockTime = tx.blockTime ?? undefined;

  const accountKeys = tx.transaction.message.accountKeys.map((k) =>
    typeof k === "string" ? k : k.pubkey.toBase58()
  );

  const instructions: InstructionInfo[] =
    tx.transaction.message.instructions.map((ix, idx) => {
      const programId =
        "programId" in ix ? ix.programId.toBase58() : String(ix);
      return {
        programId,
        programName: resolveProgramName(programId),
        index: idx,
      };
    });

  const programIds = [...new Set(instructions.map((i) => i.programId))];

  const signers = tx.transaction.message.accountKeys
    .filter((k) => (typeof k === "object" && "signer" in k ? k.signer : false))
    .map((k) => (typeof k === "string" ? k : k.pubkey.toBase58()));

  const meta: TransactionMeta = {
    fee,
    computeUnitsConsumed: computeUnitsConsumed ?? undefined,
    err,
    signers,
    recentBlockhash: tx.transaction.message.recentBlockhash,
    instructionCount: instructions.length,
  };

  // If the transaction succeeded, return early
  if (!err) {
    return {
      signature,
      status: "success",
      slot,
      blockTime,
      primaryCause: null,
      alternatives: [],
      rawLogs: logs,
      programIds,
      meta,
    };
  }

  // Build rule context
  const ctx: RuleContext = {
    logs,
    err,
    programIds,
    instructions,
    accountKeys,
    meta,
  };

  // Run the scoring engine
  const { primary, alternatives } = runRuleEngine(allRules, ctx);

  // Enrich primary cause with instruction index from logs
  if (primary) {
    const failedIdx = findFailedInstructionIndex(logs);
    if (failedIdx !== null) {
      primary.instructionIndex = failedIdx;
      const instr = instructions[failedIdx];
      if (instr) {
        primary.programId = instr.programId;
        primary.program = instr.programName ?? primary.program;
      }
    }
  }

  return {
    signature,
    status: "failed",
    slot,
    blockTime,
    primaryCause: primary,
    alternatives,
    rawLogs: logs,
    programIds,
    meta,
  };
}

function findFailedInstructionIndex(logs: string[]): number | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const match = logs[i].match(
      /Program .+ failed.*instruction #?(\d+)/i
    );
    if (match) return parseInt(match[1], 10);

    const match2 = logs[i].match(
      /Error processing Instruction (\d+)/i
    );
    if (match2) return parseInt(match2[1], 10);
  }
  return null;
}

function makeNotFound(signature: string): DecodeResult {
  return {
    signature,
    status: "not-found",
    primaryCause: null,
    alternatives: [],
    rawLogs: [],
    programIds: [],
    meta: {},
  };
}
