import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "operational",
    version: "0.1.0",
    engine: "deterministic-rule-v1",
    timestamp: new Date().toISOString(),
  });
}
