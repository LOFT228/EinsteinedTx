import { NextResponse } from "next/server";
import { fetchAndDecode } from "@/lib/rpc";

const TX_SIG_REGEX = /^[1-9A-HJ-NP-Za-km-z]{86,88}$/;

const ALLOWED_RPC_HOSTS = new Set([
  "api.mainnet-beta.solana.com",
  "api.devnet.solana.com",
  "api.testnet.solana.com",
  // Public mainnet mirror. Useful when api.mainnet-beta.solana.com is
  // unreachable from the client's network (some ISPs sinkhole that domain).
  "solana-rpc.publicnode.com",
]);

const ALLOWED_RPC_SUFFIXES = [
  ".solana.com",
  ".helius-rpc.com",
  ".quiknode.pro",
  ".publicnode.com",
];

function isAllowedRpc(endpoint: string | null): string | undefined {
  if (!endpoint) return undefined;
  try {
    const url = new URL(endpoint);
    // HTTPS only: an http endpoint would leak the request in transit and can be
    // used to reach internal plaintext services.
    if (url.protocol !== "https:") return undefined;
    if (ALLOWED_RPC_HOSTS.has(url.hostname)) return endpoint;
    if (ALLOWED_RPC_SUFFIXES.some((s) => url.hostname.endsWith(s))) {
      return endpoint;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: { signature: string } }
) {
  const { signature } = params;

  if (!signature || !TX_SIG_REGEX.test(signature)) {
    return NextResponse.json(
      { success: false, error: "Invalid transaction signature format" },
      { status: 400 }
    );
  }

  try {
    const url = new URL(_request.url);
    const rpcEndpoint = isAllowedRpc(url.searchParams.get("rpc"));

    const result = await fetchAndDecode(signature, rpcEndpoint);

    if (result.status === "not-found") {
      return NextResponse.json(
        { success: false, error: "Transaction not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to decode transaction" },
      { status: 500 }
    );
  }
}
