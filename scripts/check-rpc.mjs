/**
 * Dev utility: probe candidate Solana RPC endpoints for reachability.
 * Useful when an ISP sinkholes or blocks a provider domain.
 *
 * Usage: node scripts/check-rpc.mjs
 */

const CANDIDATES = [
  "https://api.mainnet-beta.solana.com",
  "https://api.devnet.solana.com",
  "https://solana-rpc.publicnode.com",
  "https://rpc.ankr.com/solana",
  "https://solana.drpc.org",
  "https://api.blockeden.xyz/solana/67nCBdZQSH9z3YqDDjdm",
];

async function probe(url) {
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getSlot" }),
      signal: AbortSignal.timeout(12000),
    });

    const sinkhole = res.headers.get("x-sinkhole");
    const text = await res.text();
    const ms = Date.now() - started;

    if (sinkhole) return `BLOCKED (sinkhole: ${sinkhole})`;
    if (!text) return `EMPTY BODY (HTTP ${res.status}) — likely intercepted`;

    try {
      const json = JSON.parse(text);
      if (json.result) return `OK — slot ${json.result} (${ms}ms)`;
      if (json.error) return `RPC ERROR — ${json.error.message}`;
      return `UNEXPECTED — ${text.slice(0, 80)}`;
    } catch {
      return `NON-JSON (HTTP ${res.status}) — ${text.slice(0, 80)}`;
    }
  } catch (e) {
    const cause = e.cause?.code || e.cause?.message || "";
    return `FAIL — ${e.message}${cause ? ` (${cause})` : ""}`;
  }
}

for (const url of CANDIDATES) {
  const host = new URL(url).hostname;
  console.log(`${host.padEnd(34)} → ${await probe(url)}`);
}
