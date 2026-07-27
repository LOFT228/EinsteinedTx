"use client";

interface StatusBadgeProps {
  status: "failed" | "success" | "not-found";
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const configs: Record<string, { text: string; bg: string; border: string; color: string; dot: string }> = {
    failed: { text: "Failed", bg: "bg-error/15", border: "border-error/30", color: "text-error", dot: "bg-error" },
    success: { text: "Success", bg: "bg-green-500/15", border: "border-green-500/30", color: "text-green-400", dot: "bg-green-400" },
    "not-found": { text: "Not Found", bg: "bg-muted/15", border: "border-muted/30", color: "text-muted", dot: "bg-muted" },
  };
  const config = configs[status] ?? configs["not-found"];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.border} ${config.color} border`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.text}
    </span>
  );
}
