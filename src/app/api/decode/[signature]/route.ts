import { NextResponse } from "next/server";
import { fetchAndDecode } from "@/lib/rpc";

const TX_SIG_REGEX = /^[1-9A-HJ-NP-Za-km-z]{86,88}$/;

const ALLOWED_RPC_HOSTS = new Set([
  "api.mainnet-beta.solana.com",
  "api.devnet.solana.com",
  "api.testnet.solana.com",
]);

function isAllowedRpc(endpoint: string | null): string | undefined {
  if (!endpoint) return undefined;
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    if (ALLOWED_RPC_HOSTS.has(url.hostname)) return endpoint;
    // Allow custom RPCs only on standard Solana ports
    if (url.hostname.endsWith(".solana.com") || url.hostname.endsWith(".helius-rpc.com") || url.hostname.endsWith(".quiknode.pro")) {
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
