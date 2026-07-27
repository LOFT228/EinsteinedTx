import { NextResponse } from "next/server";
import { resolveProgramName } from "@/lib/programRegistry";

export async function GET(
  _request: Request,
  { params }: { params: { programId: string } }
) {
  const { programId } = params;

  if (!programId) {
    return NextResponse.json(
      { success: false, error: "Program ID is required" },
      { status: 400 }
    );
  }

  const name = resolveProgramName(programId);

  return NextResponse.json({
    programId,
    name: name ?? "Unknown Program",
    known: !!name,
  });
}
