"use client";

import Link from "next/link";
import { ShieldCheck, User, Sparkles } from "lucide-react";

interface NavbarProps {
  onOpenOrderModal: (plan?: string) => void;
}

export function Navbar({ onOpenOrderModal }: NavbarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-xl border-b border-surface-container shadow-[0_1px_8px_rgba(0,0,0,0.03)] transition-all">
      <div className="h-20 max-w-[1240px] mx-auto px-4 md:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-extrabold text-xl text-on-surface tracking-tight">
                FR<span className="text-primary-container">reviews</span>
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-secondary-container/40 text-on-secondary-container tracking-wider uppercase font-mono">
                NFC 215
              </span>
            </div>
            <span className="text-[11px] text-on-surface-variant font-medium hidden sm:inline">
              Smart Tap-to-Review System
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8">
          <a
            href="#how-it-works"
            className="text-[14px] font-semibold text-on-surface-variant hover:text-primary-container transition-colors"
          >
            How It Works
          </a>
          <a
            href="#features"
            className="text-[14px] font-semibold text-on-surface-variant hover:text-primary-container transition-colors"
          >
            Features
          </a>
          <a
            href="#pricing-tiers"
            className="text-[14px] font-semibold text-on-surface-variant hover:text-primary-container transition-colors"
          >
            Hardware &amp; Pricing
          </a>
          <a
            href="#testimonials"
            className="text-[14px] font-semibold text-on-surface-variant hover:text-primary-container transition-colors"
          >
            Verified Proof
          </a>
          <Link
            href="/r/demo"
            className="text-[14px] font-semibold text-secondary flex items-center gap-1 hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Live Tap Demo
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-on-surface-variant hover:text-on-surface bg-surface-container-low hover:bg-surface-container transition-colors border border-outline-variant/40"
          >
            <User className="w-3.5 h-3.5" />
            <span>Merchant Portal</span>
          </Link>

          <button
            type="button"
            onClick={() => onOpenOrderModal("automated_monthly")}
            className="inline-flex items-center justify-center h-11 px-5 rounded-lg bg-primary-container text-on-primary font-semibold text-sm shadow-md hover:bg-primary transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
          >
            Get Your Cards
          </button>
        </div>
      </div>
    </header>
  );
}
