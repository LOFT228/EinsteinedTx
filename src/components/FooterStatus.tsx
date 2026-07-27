"use client";

import Logo from "./Logo";

export default function FooterStatus() {
  return (
    <footer className="border-t border-soft-border mt-20">
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center gap-2.5">
          <Logo size={26} />
          <span className="font-display text-xl lowercase tracking-tight">
            einstained<span className="text-accent">tx</span>
          </span>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          {/* Left */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs text-muted">Provider: operational</span>
            </div>
            <span className="text-xs text-muted">
              Engine: deterministic-rule-v1
            </span>
            <span className="text-xs text-muted">v0.1.0</span>
          </div>

          {/* Right */}
          <div className="flex items-center gap-6">
            <a
              href="#docs"
              className="text-xs text-muted hover:text-off-white transition-colors"
            >
              Docs
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted hover:text-off-white transition-colors"
            >
              GitHub
            </a>
            <span className="text-xs text-muted/60">
              Built for Solana builders
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
