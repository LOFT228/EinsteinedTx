import { NextResponse } from "next/server";
import type { ExplainRequest } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ExplainRequest;

    if (!body.signature || !body.primaryCause) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Deterministic explain — no external AI call, purely template-based
    const { primaryCause, rawLogs } = body;

    const explanation = buildExplanation(primaryCause, rawLogs);

    return NextResponse.json({
      explanation: explanation.summary,
      debugSteps: explanation.steps,
      uncertainty: explanation.uncertainty,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to generate explanation" },
      { status: 500 }
    );
  }
}

function buildExplanation(
  cause: ExplainRequest["primaryCause"],
  logs: string[]
) {
  const logCount = logs.length;
  const evidenceText = cause.evidence.join("; ");

  const summary = [
    `This transaction failed with the diagnosis: "${cause.label}" (confidence: ${Math.round(cause.confidence * 100)}%).`,
    "",
    cause.program
      ? `The failure occurred in the ${cause.program} program.`
      : "The failing program could not be definitively identified.",
    "",
    `Evidence from the transaction logs (${logCount} lines total):`,
    evidenceText || "No specific log fragments matched.",
    "",
    "Suggested fixes:",
    ...cause.fix.map((f, i) => `${i + 1}. ${f}`),
  ].join("\n");

  const steps = [
    "Reproduce the transaction parameters in a local validator or devnet",
    cause.program
      ? `Inspect the ${cause.program} program source or IDL for the error`
      : "Identify the failing program from the log trace",
    "Verify all account states and balances before retrying",
    "Simulate the transaction with `simulateTransaction` before sending",
    "Check if the issue is intermittent (market conditions, blockhash timing)",
  ];

  let uncertainty = "Low uncertainty — the evidence strongly supports this diagnosis.";
  if (cause.confidence < 0.5) {
    uncertainty =
      "Moderate uncertainty — the evidence is partial. Consider alternative hypotheses above.";
  }
  if (cause.confidence < 0.35) {
    uncertainty =
      "High uncertainty — this is a best guess. The logs may not contain enough signal for a definitive answer.";
  }

  return { summary, steps, uncertainty };
}
