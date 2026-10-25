import { Wifi, Sliders, TrendingUp, Zap, CheckCircle2 } from "lucide-react";

export function HowItWorks() {
  return (
    <section className="w-full bg-surface py-16 md:py-24" id="how-it-works">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-primary font-mono text-[11px] font-bold uppercase tracking-wider mb-4">
            <Zap className="w-3.5 h-3.5 fill-primary" />
            Zero-Friction Methodology
          </div>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-on-surface mb-4">
            From Checkout Counter to 5-Star Review in 3 Easy Steps
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Old-fashioned review links via SMS or email have a 1.2% completion rate. In-person NFC
            taps achieve over 34% verified review submission directly at checkout.
          </p>
        </div>

        {/* 3-Step Process Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Step 1: The Tap */}
          <div className="group bg-surface-container-lowest rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md border border-surface-container transition-all duration-200 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary-container flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Wifi className="w-6 h-6 rotate-90" />
              </div>
              <div className="flex items-center gap-2 mb-2 font-mono text-xs">
                <span className="text-primary-container font-bold uppercase tracking-wider">
                  Step 01
                </span>
                <span className="text-outline">•</span>
                <span className="text-outline uppercase">Physical Contact</span>
              </div>
              <h3 className="font-heading font-bold text-xl text-on-surface mb-2">
                The Tap
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Customer taps their smartphone against your countertop acrylic stand or smart
                badge. No app installation, no camera QR scanning, and zero pairing delays.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between text-xs text-on-surface-variant font-medium">
              <span className="flex items-center gap-1.5 text-secondary font-bold">
                <Zap className="w-4 h-4 fill-secondary" />
                0.4s Launch Speed
              </span>
              <span className="text-outline">iOS &amp; Android</span>
            </div>
          </div>

          {/* Step 2: The Filter */}
          <div className="group bg-surface-container-lowest rounded-2xl p-6 sm:p-7 shadow-md hover:shadow-xl border-2 border-secondary-container/60 transition-all duration-200 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-secondary-container/15 rounded-bl-full pointer-events-none"></div>
            <div>
              <div className="w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Sliders className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2 font-mono text-xs">
                <span className="text-secondary font-bold uppercase tracking-wider">
                  Step 02
                </span>
                <span className="text-outline">•</span>
                <span className="text-outline uppercase">Smart Protection</span>
              </div>
              <h3 className="font-heading font-bold text-xl text-on-surface mb-2">
                The Smart Filter
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Intelligent reputation gating: Happy customers jump right to your Google review
                modal. Unhappy customers are gracefully routed directly to a private WhatsApp
                alert for instant resolution.
              </p>
            </div>

            {/* Dynamic Rating Path Preview Module */}
            <div className="p-3 rounded-xl bg-surface-container-low space-y-2 border border-outline-variant/30">
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-lowest shadow-xs text-xs">
                <div className="flex items-center gap-1.5 text-secondary font-bold">
                  <span>★★★★★</span>
                  <span className="text-on-surface font-normal text-[11px]">(4–5 Stars)</span>
                </div>
                <span className="font-mono text-[10px] bg-secondary-container/50 text-on-secondary-container px-2 py-0.5 rounded font-bold">
                  ➔ Google Maps
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-lowest shadow-xs text-xs opacity-90">
                <div className="flex items-center gap-1.5 text-outline font-bold">
                  <span>★★★☆☆</span>
                  <span className="text-on-surface font-normal text-[11px]">(1–3 Stars)</span>
                </div>
                <span className="font-mono text-[10px] bg-surface-container px-2 py-0.5 rounded text-on-surface-variant font-bold">
                  ➔ Private WhatsApp
                </span>
              </div>
            </div>
          </div>

          {/* Step 3: The Growth */}
          <div className="group bg-surface-container-lowest rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md border border-surface-container transition-all duration-200 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2 font-mono text-xs">
                <span className="text-primary-container font-bold uppercase tracking-wider">
                  Step 03
                </span>
                <span className="text-outline">•</span>
                <span className="text-outline uppercase">Local Dominance</span>
              </div>
              <h3 className="font-heading font-bold text-xl text-on-surface mb-2">
                The Growth
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Google algorithms heavily reward velocity, recency, and 5-star density. Watch
                your local listing claim the #1 Map Pack spot, unlocking high-intent inbound
                search leads.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between text-xs font-semibold">
              <span className="text-secondary font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                #1 Map Pack Rank
              </span>
              <span className="text-on-surface-variant">+3.8x Calls &amp; Visits</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
