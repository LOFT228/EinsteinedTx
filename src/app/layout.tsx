import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EinstainedTX — Solana Transaction Failure Decoder",
  description:
    "Turn raw Solana transaction failures into ranked, human-readable diagnostics. RPC data, log parsing, rule-based scoring.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="noise-overlay bg-ink text-off-white min-h-screen antialiased">
        <div className="relative z-10 bg-grid-overlay min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
