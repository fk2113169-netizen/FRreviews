"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Sparkles } from "lucide-react";

interface PricingSectionProps {
  onOpenOrderModal: (plan: string) => void;
}

export function PricingSection({ onOpenOrderModal }: PricingSectionProps) {
  const [billingCycle, setBillingCycle] = useState<"standard" | "annual">("standard");

  const automatedPrice = billingCycle === "standard" ? "Rs. 4,999" : "Rs. 3,999";
  const automatedCycle = billingCycle === "standard" ? "/month" : "/month (billed annually)";

  return (
    <section className="w-full bg-surface py-16 md:py-24" id="pricing-tiers">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        {/* Section Title */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-on-surface mb-4">
            Transparent Pricing, Immediate ROI
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Choose standalone hardware for direct reviews or unlock the complete automated
            review collection engine with smart gating and AI auto-replies.
          </p>

          {/* Toggle Switch */}
          <div className="mt-8 inline-flex items-center gap-2 bg-surface-container p-1 rounded-full border border-outline-variant/30">
            <button
              type="button"
              onClick={() => setBillingCycle("standard")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                billingCycle === "standard"
                  ? "bg-surface-container-lowest text-on-surface shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Standard Pricing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                billingCycle === "annual"
                  ? "bg-surface-container-lowest text-on-surface shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span>Annual Pass</span>
              <span className="bg-secondary text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch pt-4">
          {/* Tier 1: Starter Hardware */}
          <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-xs hover:shadow-md border border-surface-container transition-all flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h3 className="font-heading font-bold text-xl text-on-surface">Starter Hardware</h3>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                  Perfect for solo mobile pros and single reception desks.
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-heading font-extrabold text-3xl sm:text-4xl text-on-surface">
                    Rs. 2,999
                  </span>
                  <span className="text-xs font-mono text-outline uppercase">one-time</span>
                </div>
                <span className="font-mono text-[11px] text-secondary font-bold uppercase mt-1 block">
                  Zero Monthly Fees Ever
                </span>
              </div>

              <ul className="space-y-3.5 mb-8 text-xs sm:text-sm text-on-surface">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>2x Custom NFC Pocket Cards</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Direct Permanent Google Link</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>High-Durability PVC Coating</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Lifetime Chip Guarantee</span>
                </li>
                <li className="flex items-center gap-2.5 text-outline line-through opacity-70">
                  <XCircle className="w-4 h-4 text-outline shrink-0" />
                  <span>Smart Negative Review Gating</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenOrderModal("starter")}
              className="w-full py-3.5 px-4 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-semibold text-sm text-center transition-colors border border-outline-variant/40"
            >
              Order Starter Pack
            </button>
          </div>

          {/* Tier 2: Premium Display */}
          <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-xs hover:shadow-md border border-surface-container transition-all flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h3 className="font-heading font-bold text-xl text-on-surface">Countertop Pro</h3>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                  For active reception desks and busy checkout counters.
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-heading font-extrabold text-3xl sm:text-4xl text-on-surface">
                    Rs. 6,999
                  </span>
                  <span className="text-xs font-mono text-outline uppercase">one-time</span>
                </div>
                <span className="font-mono text-[11px] text-secondary font-bold uppercase mt-1 block">
                  Free Priority Shipping Across Pakistan
                </span>
              </div>

              <ul className="space-y-3.5 mb-8 text-xs sm:text-sm text-on-surface">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>2x Heavyweight Acrylic Stands</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>2x Backup NFC Pocket Cards</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Direct Google Maps Integration</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Secondary QR Backup Laser Print</span>
                </li>
                <li className="flex items-center gap-2.5 text-outline line-through opacity-70">
                  <XCircle className="w-4 h-4 text-outline shrink-0" />
                  <span>Autonomous AI Review Responder</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenOrderModal("pro")}
              className="w-full py-3.5 px-4 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-semibold text-sm text-center transition-colors border border-outline-variant/40"
            >
              Order Pro Hardware
            </button>
          </div>

          {/* Tier 3: The Automated Engine (RECOMMENDED) */}
          <div className="relative bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-between ring-2 ring-primary-container z-10">
            {/* Recommendation Badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary-container text-on-primary font-mono text-[10px] font-bold tracking-widest uppercase shadow-md flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              Most Popular Choice
            </div>

            <div>
              <div className="mb-6 pt-2">
                <h3 className="font-heading font-bold text-xl text-on-surface">Automated Engine</h3>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                  Full software automation + zero hardware cost included.
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-heading font-extrabold text-3xl sm:text-4xl text-primary-container">
                    {automatedPrice}
                  </span>
                  <span className="text-xs font-mono text-outline">{automatedCycle}</span>
                </div>
                <span className="font-mono text-[11px] text-secondary font-bold uppercase mt-1 block">
                  Includes Free Rs. 6,999 Hardware Kit
                </span>
              </div>

              <ul className="space-y-3.5 mb-8 text-xs sm:text-sm text-on-surface">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    <strong>FREE</strong> 2x Heavyweight Acrylic Stands (Rs. 0)
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Smart 1-to-3 Star Negative Review Shield</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Autonomous AI Review Auto-Replies</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Multi-Location Telemetry &amp; Staff Tracking</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>Dedicated Priority Review Concierge</span>
                </li>
              </ul>
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  onOpenOrderModal(
                    billingCycle === "standard" ? "automated_monthly" : "automated_annual"
                  )
                }
                className="w-full py-3.5 px-4 rounded-xl bg-primary-container text-on-primary font-bold text-sm text-center shadow-md hover:bg-primary transition-all duration-200 active:scale-98"
              >
                Start 14-Day Free Trial
              </button>
              <p className="font-mono text-[10px] text-center text-outline mt-2.5">
                Hardware ships next business day • Cancel anytime
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
