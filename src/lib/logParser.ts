/**
 * Log parser — extracts structured signals from raw Solana transaction logs
 */

export interface ParsedLogEvent {
  programId: string;
  depth: number;
  messages: string[];
  failed: boolean;
  errorMessage?: string;
}

export function parseLogs(logs: string[]): ParsedLogEvent[] {
  const events: ParsedLogEvent[] = [];
  const stack: ParsedLogEvent[] = [];

  for (const line of logs) {
    // Program invocation
    const invokeMatch = line.match(
      /^Program (\w+) invoke \[(\d+)\]/
    );
    if (invokeMatch) {
      const event: ParsedLogEvent = {
        programId: invokeMatch[1],
        depth: parseInt(invokeMatch[2], 10),
        messages: [],
        failed: false,
      };
      stack.push(event);
      continue;
    }

    // Program success
    const successMatch = line.match(/^Program (\w+) success/);
    if (successMatch && stack.length > 0) {
      const event = stack.pop()!;
      events.push(event);
      continue;
    }

    // Program failure
    const failMatch = line.match(/^Program (\w+) failed: (.*)/);
    if (failMatch && stack.length > 0) {
      const event = stack.pop()!;
      event.failed = true;
      event.errorMessage = failMatch[2];
      events.push(event);
      continue;
    }

    // Program log / data lines
    if (stack.length > 0) {
      stack[stack.length - 1].messages.push(line);
    }
  }

  // Drain remaining stack
  while (stack.length > 0) {
    events.push(stack.pop()!);
  }

  return events;
}

export function extractErrorCode(logs: string[]): string | null {
  for (const line of logs) {
    const match = line.match(/custom program error: (0x[0-9a-fA-F]+)/i);
    if (match) return match[1];
  }
  return null;
}

export function extractFailedProgram(logs: string[]): string | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const match = logs[i].match(/^Program (\w+) failed/);
    if (match) return match[1];
  }
  return null;
}

export function extractAnchorError(
  logs: string[]
): { code: number; name: string; message: string } | null {
  for (const line of logs) {
    const match = line.match(
      /AnchorError.*?Error Code: (\w+)\. Error Number: (\d+)\. Error Message: (.+)/i
    );
    if (match) {
      return {
        code: parseInt(match[2], 10),
        name: match[1],
        message: match[3].trim(),
      };
    }
  }
  return null;
}
