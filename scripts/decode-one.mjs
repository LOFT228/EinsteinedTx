/**
 * Dev utility: decode a single signature through the local API and print the
 * full diagnosis, including raw logs.
 *
 * Usage: node scripts/decode-one.mjs <signature> [port]
 */

const signature = process.argv[2];
const PORT = process.argv[3] || "3005";

if (!signature) {
  console.error("Usage: node scripts/decode-one.mjs <signature> [port]");
  process.exit(1);
}

console.log(`signature: ${signature}`);
console.log(`length:    ${signature.length} chars\n`);

const res = await fetch(`http://localhost:${PORT}/api/decode/${signature}`);
const text = await res.text();

let json;
try {
  json = JSON.parse(text);
} catch {
  console.log(`HTTP ${res.status} — non-JSON response:\n${text.slice(0, 500)}`);
  process.exit(1);
}

console.log(`HTTP ${res.status}`);

if (!json.success) {
  console.log(`error: ${json.error}`);
  process.exit(0);
}

const d = json.data;
console.log(`\n═══ TRANSACTION ═══`);
console.log(`status:      ${d.status}`);
console.log(`slot:        ${d.slot}`);
console.log(
  `blockTime:   ${d.blockTime ? new Date(d.blockTime * 1000).toISOString() : "—"}`
);
console.log(`fee:         ${d.meta.fee} lamports`);
console.log(`CU consumed: ${d.meta.computeUnitsConsumed ?? "—"}`);
console.log(`instructions:${d.meta.instructionCount ?? "—"}`);
console.log(`err:         ${JSON.stringify(d.meta.err)}`);
console.log(`programs:    ${d.programIds.join("\n             ")}`);

if (d.primaryCause) {
  const p = d.primaryCause;
  console.log(`\n═══ PRIMARY CAUSE ═══`);
  console.log(`${p.label}`);
  console.log(
    `confidence:  ${Math.round(p.confidence * 100)}% (${p.confidenceLevel})`
  );
  console.log(`program:     ${p.program ?? "—"}`);
  console.log(`programId:   ${p.programId ?? "—"}`);
  console.log(`instruction: #${p.instructionIndex ?? "—"}`);
  console.log(`\nevidence:`);
  p.evidence.forEach((e) => console.log(`  · ${e}`));
  console.log(`\nfixes:`);
  p.fix.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
} else {
  console.log(`\n═══ PRIMARY CAUSE ═══\n(no rule matched)`);
}

if (d.alternatives.length > 0) {
  console.log(`\n═══ ALTERNATIVES (${d.alternatives.length}) ═══`);
  d.alternatives.forEach((a) =>
    console.log(
      `  · ${a.label} — ${Math.round(a.confidence * 100)}% (${a.confidenceLevel})`
    )
  );
}

console.log(`\n═══ RAW LOGS (${d.rawLogs.length}) ═══`);
d.rawLogs.forEach((l, i) =>
  console.log(`${String(i + 1).padStart(3, " ")} | ${l}`)
);
