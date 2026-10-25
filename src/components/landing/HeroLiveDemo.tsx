"use client";

import { useState } from "react";
import {
  Star,
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function HeroLiveDemo() {
  const [selectedStars, setSelectedStars] = useState<number | null>(null);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [routingLog, setRoutingLog] = useState<string[]>([]);

  function handleSelect(stars: number) {
    setSelectedStars(stars);
    const timestamp = new Date().toLocaleTimeString();

    if (stars >= 4) {
      setRoutingLog((prev) => [
        `[${timestamp}] Rating: ${stars}★ -> DECISION: REDIRECT_PUBLIC`,
        `[${timestamp}] 4-5★ verified: Routing to Google Maps review gateway`,
        `[${timestamp}] Latency: 18ms | Positive review flow initiated`,
        ...prev.slice(0, 3),
      ]);
    } else {
      setRoutingLog((prev) => [
        `[${timestamp}] Rating: ${stars}★ -> DECISION: INTERCEPT_PRIVATE`,
        `[${timestamp}] Negative rating intercepted. Google Maps route bypassed`,
        `[${timestamp}] Executive resolution ticket generated for leadership`,
        ...prev.slice(0, 3),
      ]);
    }
  }

  function handleReset() {
    setSelectedStars(null);
    setHoveredStar(null);
    setRoutingLog([]);
  }

  return (
    <div className="w-full max-w-5xl lg:max-w-6xl mx-auto rounded-xl border border-white/[0.08] bg-[#0E1117] p-6 sm:p-8 relative">
      {/* Top telemetry bar */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
          </div>
          <span className="text-[11px] font-mono text-zinc-400 ml-2">
            smart_shield_routing.ts
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-zinc-300">
            INTERACTIVE ROUTING DEMO
          </span>
          {selectedStars !== null && (
            <button
              onClick={handleReset}
              className="text-[11px] font-mono text-zinc-400 hover:text-zinc-200 flex items-center gap-1 bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.08]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Rating Interface Demo */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-lg bg-[#08090D] border border-white/[0.08] text-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-[10px] font-mono text-zinc-400 mb-3">
              <Lock className="w-3 h-3 text-zinc-400" />
              <span>APEX DENTAL STUDIO • VERIFIED VISIT</span>
            </div>

            <h3 className="text-base sm:text-lg font-semibold text-zinc-100 mb-1">
              Select a Star Rating to Test
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Click any star below to see how customer feedback is routed conditionally in real time.
            </p>

            {/* Stars */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 py-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled =
                  (hoveredStar !== null && star <= hoveredStar) ||
                  (hoveredStar === null && selectedStars !== null && star <= selectedStars);

                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(null)}
                    onClick={() => handleSelect(star)}
                    className="p-1 sm:p-2 rounded-md transition-transform hover:scale-105 active:scale-95"
                  >
                    <Star
                      className={cn(
                        "w-8 h-8 sm:w-9 sm:h-9 transition-colors",
                        isFilled
                          ? "fill-amber-400 text-amber-400"
                          : "text-zinc-700 hover:text-zinc-500"
                      )}
                    />
                    <div className="text-[10px] font-mono text-zinc-500 mt-1">
                      {star}★
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedStars === null && (
              <div className="mt-4 p-2.5 rounded bg-white/[0.02] border border-white/[0.06] text-[11px] font-mono text-zinc-400">
                Select 5★ to test Google Maps routing, or 2★ to test negative intercept.
              </div>
            )}

            {selectedStars !== null && selectedStars >= 4 && (
              <div className="mt-4 p-3 rounded bg-emerald-500/10 border border-emerald-500/20 text-left animate-in fade-in duration-150">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>RATING &gt;= 4 DETECTED</span>
                </div>
                <p className="text-[11px] text-zinc-300">
                  Customer is redirected directly to your Google Business Profile to publish their review.
                </p>
                <div className="mt-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Status: REDIRECTED_PUBLIC
                  </span>
                </div>
              </div>
            )}

            {selectedStars !== null && selectedStars <= 3 && (
              <div className="mt-4 p-3 rounded bg-red-500/10 border border-red-500/20 text-left animate-in fade-in duration-150">
                <div className="flex items-center gap-2 text-red-400 text-xs font-semibold mb-1">
                  <ShieldAlert className="w-4 h-4" />
                  <span>RATING &lt;= 3 INTERCEPTED</span>
                </div>
                <p className="text-[11px] text-zinc-300">
                  Google Maps link is blocked. Customer expands private resolution form sent directly to ownership.
                </p>
                <div className="mt-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                    Status: INTERCEPTED_PRIVATE
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Telemetry & Decision Tree Log */}
        <div className="lg:col-span-5 space-y-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold flex items-center justify-between">
            <span>Routing Telemetry Log</span>
            <span className="text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              ACTIVE
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#08090D] border border-white/[0.08] min-h-[160px] flex flex-col justify-between">
            <div className="space-y-1.5 text-[11px]">
              {routingLog.length === 0 ? (
                <div className="text-zinc-500">
                  Awaiting rating interaction...
                  <br />
                  <span className="text-zinc-600 text-[10px]">
                    Ready to route 1 to 5 star payloads.
                  </span>
                </div>
              ) : (
                routingLog.map((log, i) => (
                  <div
                    key={i}
                    className={cn(
                      "text-[10.5px] leading-relaxed",
                      log.includes("REDIRECT_PUBLIC")
                        ? "text-emerald-400"
                        : log.includes("INTERCEPT")
                        ? "text-red-400"
                        : "text-zinc-400"
                    )}
                  >
                    {log}
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-white/[0.06] text-[10px] text-zinc-500 flex items-center justify-between">
              <span>Apex Dental Studio</span>
              <span>Shield Protection: 100%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-[10px]">
            <div className="p-2 rounded bg-white/[0.04] border border-white/[0.08]">
              <div className="text-zinc-500">Public Yield</div>
              <div className="text-emerald-400 font-bold text-xs mt-0.5">96.8%</div>
            </div>
            <div className="p-2 rounded bg-white/[0.04] border border-white/[0.08]">
              <div className="text-zinc-500">Shield Intercepts</div>
              <div className="text-red-400 font-bold text-xs mt-0.5">100% Caught</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
