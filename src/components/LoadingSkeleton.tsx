"use client";

export default function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Verdict skeleton */}
      <div className="rounded-2xl bg-slate border border-soft-border p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-primary/20 animate-pulse" />
          <div className="micro-label text-muted">Analyzing transaction…</div>
        </div>
        <div className="h-6 bg-ink/80 rounded-lg w-3/4" />
        <div className="h-2 bg-ink/60 rounded-full w-full" />
        <div className="space-y-2">
          <div className="h-3 bg-ink/50 rounded w-5/6" />
          <div className="h-3 bg-ink/50 rounded w-4/6" />
          <div className="h-3 bg-ink/50 rounded w-3/6" />
        </div>
      </div>

      {/* Evidence skeleton */}
      <div className="rounded-2xl bg-slate border border-soft-border p-6 space-y-3">
        <div className="h-3 bg-ink/40 rounded w-1/3" />
        <div className="space-y-1.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-4 bg-ink/30 rounded"
              style={{ width: `${70 + Math.random() * 30}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
