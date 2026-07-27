"use client";

export default function EmptyState() {
  return (
    <div className="rounded-2xl bg-slate/50 border border-dashed border-soft-border p-12 text-center">
      <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
        <svg
          className="w-6 h-6 text-accent/70"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
      </div>
      <h3 className="font-display text-xl text-off-white mb-2">
        Paste a failed transaction signature to begin analysis.
      </h3>
      <p className="text-sm text-muted max-w-md mx-auto">
        We will fetch the provider data, parse the logs, and rank the most
        likely cause.
      </p>
    </div>
  );
}
