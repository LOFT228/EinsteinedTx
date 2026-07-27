"use client";

import { useState } from "react";
import CopyButton from "./CopyButton";

interface RawLogsViewerProps {
  logs: string[];
}

export default function RawLogsViewer({ logs }: RawLogsViewerProps) {
  const [filter, setFilter] = useState("");

  const filteredLogs = filter
    ? logs.filter((l) => l.toLowerCase().includes(filter.toLowerCase()))
    : logs;

  return (
    <div className="rounded-2xl bg-slate border border-soft-border overflow-hidden">
      <div className="px-5 py-3 border-b border-soft-border flex items-center justify-between">
        <p className="micro-label">Raw Logs</p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter…"
            className="w-40 px-2.5 py-1 rounded-lg bg-ink border border-soft-border text-xs text-off-white font-mono placeholder:text-muted/40 focus:outline-none focus:border-primary/30"
          />
          <CopyButton text={logs.join("\n")} label="Copy" />
        </div>
      </div>
      <div className="max-h-80 overflow-y-auto p-4 space-y-0.5">
        {filteredLogs.map((line, i) => {
          const isError =
            line.toLowerCase().includes("failed") ||
            line.toLowerCase().includes("error");
          return (
            <div
              key={i}
              className={`log-line px-2 py-0.5 rounded ${
                isError ? "text-error/80" : "text-muted/70"
              }`}
            >
              {line}
            </div>
          );
        })}
        {filteredLogs.length === 0 && (
          <p className="text-xs text-muted italic">
            {filter ? "No matching log lines" : "No logs available"}
          </p>
        )}
      </div>
    </div>
  );
}
