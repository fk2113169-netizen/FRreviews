import {
  Shield,
  Bot,
  BarChart3,
  CheckCircle,
  MessageCircle,
  Lock,
  Sparkles,
} from "lucide-react";

export function BentoFeatures() {
  return (
    <section className="w-full bg-surface-container-low py-16 md:py-24 border-y border-surface-container" id="features">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <span className="font-mono text-xs font-bold text-primary-container uppercase tracking-wider mb-2 block">
              Enterprise Quality • Turnkey Setup
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-on-surface">
              Engineered For Frictionless Review Velocity
            </h2>
          </div>
          <p className="text-sm sm:text-base text-on-surface-variant max-w-md leading-relaxed">
            Hardware durability meets software intelligence. Built to handle busy checkout counters
            while automating your local reputation operations.
          </p>
        </div>

        {/* Bento Grid (4 Cards: 1 Large 8-col, 1 4-col, then 2 6-col) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Large Bento 1: Smart Negative Review Deflection (8 Cols) */}
          <div className="lg:col-span-8 bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-xs border border-surface-container flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-secondary-container/40 text-secondary flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-mono text-[10px] font-bold uppercase tracking-wider">
                  Reputation Shield
                </span>
              </div>
              <h3 className="font-heading font-bold text-xl sm:text-2xl text-on-surface mb-2">
                Smart Negative Review Deflection
              </h3>
              <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mb-6 leading-relaxed">
                Intercept negative experiences before they go public. When an upset customer taps,
                they are presented with an immediate resolution form that triggers an urgent private
                WhatsApp alert straight to your manager&apos;s phone.
              </p>
            </div>

            {/* Feature Visualization: WhatsApp Alert Simulation */}
            <div className="w-full bg-surface-container-low rounded-xl p-4 sm:p-5 border border-outline-variant/30">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-surface-container">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <MessageCircle className="w-4 h-4 fill-white" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-on-surface">
                      FRreviews WhatsApp Alert
                    </span>
                    <span className="bg-secondary-container/60 text-secondary text-[10px] px-2 py-0.5 rounded-full font-mono uppercase font-bold">
                      Instant Intercept
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-outline">
                  Just now • Storefront Terminal #1
                </span>
              </div>
              <div className="pt-3 space-y-2">
                <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  ⚠️ Counter customer rated 2 stars:{" "}
                  <span className="font-medium text-on-surface italic">
                    &quot;Great experience overall but checkout queue took longer than expected.&quot;
                  </span>
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono bg-secondary-container/40 text-on-secondary-container px-2.5 py-0.5 rounded-md font-bold">
                    <Lock className="w-3 h-3" /> Routed to Private WhatsApp
                  </span>
                  <span className="text-[11px] text-outline">
                    Google Review Intercepted • Zero Public Negative Impact
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bento 2: Autonomous AI Auto-Replies (4 Cols) */}
          <div className="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-xs border border-surface-container flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary-container flex items-center justify-center mb-4">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-bold text-xl text-on-surface mb-2">
                AI Auto-Replies
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Never leave a review unanswered. FRreviews drafts and publishes personalized,
                context-rich responses in your custom brand voice within 5 minutes.
              </p>
            </div>
            <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 space-y-2">
              <div className="flex items-center gap-1.5 text-secondary font-bold text-xs uppercase font-mono">
                <Sparkles className="w-3.5 h-3.5" /> Generated Response
              </div>
              <p className="text-xs text-on-surface italic leading-relaxed">
                &quot;Thanks for visiting us, Michael! We&apos;re thrilled you had a comfortable
                session and appreciate your support.&quot;
              </p>
            </div>
          </div>

          {/* Bento 3: Telemetry & Analytics (6 Cols) */}
          <div className="lg:col-span-6 bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-xs border border-surface-container flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-tertiary-container/15 text-tertiary flex items-center justify-center mb-4">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-bold text-xl text-on-surface mb-2">
                Real-Time Hardware Telemetry
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Monitor foot-traffic engagement across all counters. Track tap counts per
                location, identify top-performing staff members, and uncover peak review hours.
              </p>
            </div>

            {/* Mini Bar Chart Metric Visual */}
            <div className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/30">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs sm:text-sm font-bold text-on-surface">
                  Weekly Review Tap Volume
                </span>
                <span className="text-xs font-bold text-secondary font-mono">
                  +44% vs last week
                </span>
              </div>
              {/* Bar Chart Visualization */}
              <div className="h-24 flex items-end justify-between gap-2 pt-2">
                {[
                  { day: "M", height: "h-8", active: false },
                  { day: "T", height: "h-12", active: false },
                  { day: "W", height: "h-10", active: false },
                  { day: "T", height: "h-16", active: false },
                  { day: "F", height: "h-20", active: true },
                  { day: "S", height: "h-24", active: true },
                  { day: "S", height: "h-14", active: false },
                ].map((item, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-1.5">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        item.active
                          ? "bg-primary-container shadow-xs"
                          : "bg-primary-fixed hover:bg-primary-fixed-dim"
                      } ${item.height}`}
                    ></div>
                    <span
                      className={`text-[10px] font-mono ${
                        item.active ? "text-primary-container font-bold" : "text-outline"
                      }`}
                    >
                      {item.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bento 4: Commercial-Grade NFC Hardware (6 Cols) */}
          <div className="lg:col-span-6 bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-xs border border-surface-container flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-container text-on-surface flex items-center justify-center mb-4">
                <CheckCircle className="w-5 h-5 text-secondary" />
              </div>
              <h3 className="font-heading font-bold text-xl text-on-surface mb-2">
                Commercial-Grade Hardware Specs
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                Crafted for high-turnover hospitality and medical counters. Industrial UV-sealed
                finish, anti-scratch clear cast acrylic, and tested for over 100,000 taps with a
                lifetime hardware warranty.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col">
                <span className="font-heading font-bold text-2xl text-on-surface">100k+</span>
                <span className="font-mono text-[10px] text-outline uppercase tracking-wider">
                  Guaranteed Taps
                </span>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex flex-col">
                <span className="font-heading font-bold text-2xl text-on-surface">IP67</span>
                <span className="font-mono text-[10px] text-outline uppercase tracking-wider">
                  Spill &amp; Water Resistant
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
