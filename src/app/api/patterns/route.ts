import { NextResponse } from "next/server";
import { failurePatterns } from "@/data/patterns";

export async function GET() {
  return NextResponse.json({ patterns: failurePatterns });
}
