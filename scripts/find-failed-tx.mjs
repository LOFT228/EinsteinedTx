/**
 * Dev utility: find recent FAILED mainnet transactions for a busy program,
 * then run them through the local EinstainedTX decode API.
 *
 * Usage: node scripts/find-failed-tx.mjs [localPort]
 */

const RPC = process.env.SOLANA_RPC_URL || "https://solana-rpc.publicnode.com";
const PORT = process.argv[2] || "3005";

// Busy programs that produce plenty of real-world failures.
const PROGRAMS = [
  ["Jupiter v6", "JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4"],
  ["Raydium AMM", "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8"],
  ["SPL Token", "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"],
];

async function rpc(method, params) {
  const res = await fetch(RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`RPC ${method} → HTTP ${res.status}`);
  const json = await res.json();
  if (json.error) throw new Error(`RPC ${method} → ${json.error.message}`);
  return json.result;
}

async function findFailed() {
  for (const [name, programId] of PROGRAMS) {
    try {
      const sigs = await rpc("getSignaturesForAddress", [
        programId,
        { limit: 100 },
      ]);
      const failed = (sigs || []).filter((s) => s.err !== null);
      console.log(
        `${name}: ${sigs?.length ?? 0} recent, ${failed.length} failed`
      );
      if (failed.length > 0) return failed.slice(0, 3).map((s) => s.signature);
    } catch (e) {
      console.log(`${name}: ${e.message}`);
    }
  }
  return [];
}

async function decode(signature) {
  const res = await fetch(`http://localhost:${PORT}/api/decode/${signature}`);
  const json = await res.json();
  console.log(`\n─── ${signature.slice(0, 20)}… → HTTP ${res.status} ───`);

  if (!json.success) {
    console.log(`  error: ${json.error}`);
    return;
  }

  const d = json.data;
  console.log(`  status:      ${d.status}`);
  console.log(`  slot:        ${d.slot}`);
  console.log(`  logs:        ${d.rawLogs.length} lines`);
  console.log(`  programs:    ${d.programIds.length}`);
  console.log(`  fee:         ${d.meta.fee} lamports`);
  console.log(`  CU consumed: ${d.meta.computeUnitsConsumed}`);

  if (d.primaryCause) {
    const p = d.primaryCause;
    console.log(`  ▸ PRIMARY:   ${p.label}`);
    console.log(
      `    confidence: ${Math.round(p.confidence * 100)}% (${p.confidenceLevel})`
    );
    console.log(`    program:    ${p.program ?? "—"}`);
    console.log(`    instr idx:  ${p.instructionIndex ?? "—"}`);
    console.log(`    evidence:   ${p.evidence.length} fragment(s)`);
    p.evidence.slice(0, 2).forEach((e) => console.log(`      · ${e.slice(0, 90)}`));
    console.log(`    fixes:      ${p.fix.length}`);
  } else {
    console.log(`  ▸ PRIMARY:   (no rule matched)`);
  }

  console.log(`  alternatives: ${d.alternatives.length}`);
  d.alternatives.slice(0, 3).forEach((a) =>
    console.log(`      · ${a.label} — ${Math.round(a.confidence * 100)}%`)
  );
}

const signatures = await findFailed();

if (signatures.length === 0) {
  console.log("\nNo failed transactions found in the sampled window.");
  process.exit(0);
}

console.log(`\nDecoding ${signatures.length} failed tx via local API…`);
for (const sig of signatures) {
  try {
    await decode(sig);
  } catch (e) {
    console.log(`  decode failed: ${e.message}`);
  }
}
