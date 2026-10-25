"use client";

import { DailyMetric } from "@/types";
import { ShieldCheck, ShieldAlert, Radio } from "lucide-react";

interface TelemetryChartProps {
  metrics: DailyMetric[];
}

export function TelemetryChart({ metrics }: TelemetryChartProps) {
  const maxSent = Math.max(...metrics.map((m) => m.sent), 150);

  return (
    <div className="noir-card rounded-lg p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-white/[0.08] gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-zinc-100">
              14-Day Routing Telemetry
            </h3>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              REAL-TIME SYNC
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Review invitations dispatched, 4–5★ Google redirects, and private intercepts
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-zinc-600"></span>
            <span className="text-zinc-400">Sent Invites</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
            <span className="text-emerald-400">4-5★ Google Maps</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500"></span>
            <span className="text-red-400">Shielded Intercepts</span>
          </div>
        </div>
      </div>

      {/* Bar Chart Visualization */}
      <div className="h-48 flex items-end gap-2 pt-6 pb-2">
        {metrics.map((item, idx) => {
          const sentHeight = (item.sent / maxSent) * 100;
          const redirectHeight = (item.fiveStarRedirects / maxSent) * 100;
          const interceptHeight = Math.max((item.shieldedIntercepts / maxSent) * 100, 4);

          return (
            <div
              key={idx}
              className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer"
            >
              {/* Tooltip on hover */}
              <div className="opacity-0 group-hover:opacity-100 pointer-events-none absolute bottom-full mb-2 bg-[#08090D] border border-white/[0.12] p-2 rounded shadow-xl text-[10px] font-mono z-20 whitespace-nowrap transition-opacity">
                <div className="font-semibold text-zinc-200 border-b border-white/[0.08] pb-1 mb-1">
                  {item.date}
                </div>
                <div className="text-zinc-300">Dispatched: {item.sent}</div>
                <div className="text-emerald-400">4-5★ Google: {item.fiveStarRedirects}</div>
                <div className="text-red-400">Shielded: {item.shieldedIntercepts}</div>
              </div>

              {/* Combined Bars */}
              <div className="w-full max-w-[28px] flex items-end justify-center gap-0.5 h-full">
                {/* Sent Bar */}
                <div
                  style={{ height: `${sentHeight}%` }}
                  className="w-2 bg-zinc-800 group-hover:bg-zinc-700 rounded-t-sm transition-all"
                ></div>
                {/* Google 5-Star Redirect Bar */}
                <div
                  style={{ height: `${redirectHeight}%` }}
                  className="w-2.5 bg-emerald-500/80 group-hover:bg-emerald-400 rounded-t-sm transition-all"
                ></div>
                {/* Shielded Intercept Bar */}
                <div
                  style={{ height: `${interceptHeight}%` }}
                  className="w-1.5 bg-red-500/80 group-hover:bg-red-400 rounded-t-sm transition-all"
                ></div>
              </div>

              <div className="text-[9px] font-mono text-zinc-500 mt-2 truncate max-w-full">
                {item.date.split(" ")[1]}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Telemetry Insight Bar */}
      <div className="mt-4 pt-3 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="flex items-center gap-2 p-2 rounded bg-white/[0.02] border border-white/[0.08]">
          <Radio className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-zinc-400 text-[11px]">
            Avg Routing Latency: <strong className="text-zinc-200 font-mono">1.2s</strong>
          </span>
        </div>
        <div className="flex items-center gap-2 p-2 rounded bg-white/[0.02] border border-white/[0.08]">
          <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-zinc-400 text-[11px]">
            Positive Routing Ratio: <strong className="text-emerald-400 font-mono">96.8%</strong>
          </span>
        </div>
        <div className="flex items-center gap-2 p-2 rounded bg-white/[0.02] border border-white/[0.08]">
          <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
          <span className="text-zinc-400 text-[11px]">
            Leakage to Google Maps: <strong className="text-zinc-200 font-mono">0 Reviews</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
