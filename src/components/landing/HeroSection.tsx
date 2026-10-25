"use client";

import { Star, CheckCircle2, ArrowRight, PlayCircle } from "lucide-react";
import { HeroSimulator } from "./HeroSimulator";

interface HeroSectionProps {
  onOpenOrderModal: (plan?: string) => void;
}

export function HeroSection({ onOpenOrderModal }: HeroSectionProps) {
  return (
    <section className="relative w-full overflow-hidden bg-surface pt-10 pb-16 md:pt-16 md:pb-24">
      {/* Subtle Ambient Glow Background Orbs */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-48 -right-32 w-[420px] h-[420px] bg-secondary-container/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Hero Copy Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6 z-10">
            {/* Trust Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant/40 shadow-sm">
              <span className="flex items-center text-secondary font-bold text-xs">
                <Star className="w-3.5 h-3.5 fill-secondary text-secondary mr-1" />
                4.9/5 Average Rating
              </span>
              <span className="text-outline text-xs">•</span>
              <span className="text-xs font-semibold text-on-surface-variant">
                180,000+ Verified Reviews Generated
              </span>
            </div>

            {/* Main Value Prop Headline */}
            <h1 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl lg:text-[54px] text-on-surface tracking-tight leading-[1.12]">
              Turn Happy Customers Into{" "}
              <span className="text-primary-container">5-Star Google Reviews</span>{" "}
              instantly.
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg text-on-surface-variant max-w-xl leading-relaxed">
              No more awkward asking. Just tap the NFC card and watch your local rankings
              soar. The zero-friction physical hardware system built for modern storefronts.
            </p>

            {/* CTAs & Micro-Proof */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onOpenOrderModal("automated_monthly")}
                className="relative group inline-flex items-center justify-center h-13 px-7 rounded-xl bg-primary-container text-on-primary font-bold text-sm shadow-md hover:bg-primary transition-all duration-200 hover:-translate-y-0.5 overflow-hidden text-center cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Get Your Hardware Kit
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
                <div className="absolute inset-0 w-1/2 h-full bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-out"></div>
              </button>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center h-13 px-6 rounded-xl bg-surface-container-lowest text-on-surface font-semibold text-sm shadow-sm border border-outline-variant/40 hover:bg-surface-container-low transition-all duration-200 text-center"
              >
                <PlayCircle className="w-4 h-4 mr-2 text-primary-container" />
                See How It Works
              </a>
            </div>

            {/* Quick Risk Reversals */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-on-surface-variant text-xs sm:text-[13px] font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                Works on all iPhone &amp; Android
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                No app download required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                Instant setup in under 60s
              </span>
            </div>
          </div>

          {/* Right Hero Interactive Hardware Simulation (5 cols) */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
            <HeroSimulator />
          </div>
        </div>
      </div>
    </section>
  );
}
