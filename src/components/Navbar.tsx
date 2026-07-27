"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Logo from "./Logo";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "glass-panel py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 group">
          <Logo size={30} className="transition-transform duration-300 group-hover:rotate-[8deg]" />
          <span className="font-display text-2xl lowercase tracking-tight">
            einstained<span className="text-accent">tx</span>
          </span>
        </a>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-8">
          {["Decode", "Patterns", "Docs"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-sm text-muted hover:text-off-white transition-colors duration-200"
            >
              {item}
            </a>
          ))}
        </div>

        {/* CTA + badge */}
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.65rem] font-medium tracking-wide uppercase border border-accent/20 text-accent/80">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Provider-backed
          </span>
          <a
            href="#decode"
            className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-bright text-ink text-sm font-semibold signal-bloom transition-all duration-200"
          >
            Decode Tx
          </a>
        </div>
      </div>
    </motion.nav>
  );
}
