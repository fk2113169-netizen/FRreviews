"use client";

import {
  Star,
  TrendingUp,
  ShieldAlert,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
  MessageSquareCheck,
} from "lucide-react";
import { DashboardStats } from "@/types";

interface KpiCardsProps {
  stats: DashboardStats;
}

export function KpiCards({ stats }: KpiCardsProps) {
  const {
    publicRatingVelocity,
    conversionFunnel,
    shieldedNegativeIntercepts,
    aiReplyCoverage,
  } = stats;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* CARD 1: Public Rating Velocity */}
      <div className="noir-card rounded-lg p-4 relative overflow-hidden group hover:border-white/[0.16] transition-all duration-150">
        <div className="flex items-center justify-between text-zinc-400 mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
            Public Rating Velocity
          </span>
          <div className="p-1 rounded bg-amber-400/10 border border-amber-400/20 text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-2xl font-bold font-mono tracking-tight text-zinc-100">
            {publicRatingVelocity.current.toFixed(2)}
          </span>
          <span className="text-amber-400 text-base">★</span>
          <span className="text-[11px] font-mono text-zinc-400">
            ({publicRatingVelocity.totalPublicCount} verified)
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>{publicRatingVelocity.delta}</span>
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-400">
          <span>Target: 4.90 ★</span>
          <span className="text-emerald-400 font-semibold">OPTIMAL</span>
        </div>
      </div>

      {/* CARD 2: Review Conversion Funnel */}
      <div className="noir-card rounded-lg p-4 relative overflow-hidden group hover:border-white/[0.16] transition-all duration-150">
        <div className="flex items-center justify-between text-zinc-400 mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
            Conversion Funnel
          </span>
          <div className="p-1 rounded bg-sky-400/10 border border-sky-400/20 text-sky-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-2xl font-bold font-mono tracking-tight text-zinc-100">
            {conversionFunnel.ratePercentage}%
          </span>
          <span className="text-[11px] font-mono text-sky-400 font-medium">
            Published Rate
          </span>
        </div>

        <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-2">
          <span>{conversionFunnel.sent} Sent</span>
          <span>→</span>
          <span>{conversionFunnel.clicked} Clicked</span>
          <span>→</span>
          <span className="text-zinc-200 font-semibold">{conversionFunnel.published} Pub</span>
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-400">
          <span>Dropoff: 17.7%</span>
          <span className="text-sky-400 font-semibold">HIGH YIELD</span>
        </div>
      </div>

      {/* CARD 3: Shielded Negative Intercepts */}
      <div className="noir-card rounded-lg p-4 relative overflow-hidden group hover:border-white/[0.16] transition-all duration-150">
        <div className="flex items-center justify-between text-zinc-400 mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
            Shielded Negative Intercepts
          </span>
          <div className="p-1 rounded bg-red-400/10 border border-red-400/20 text-red-400">
            <ShieldAlert className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-2xl font-bold font-mono tracking-tight text-red-400">
            {shieldedNegativeIntercepts.totalIntercepted}
          </span>
          <span className="text-[11px] font-mono text-zinc-400">
            Caught Privately
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{shieldedNegativeIntercepts.resolvedCount} Resolved Internally</span>
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-400">
          <span>Google Leakage: 0.0%</span>
          <span className="text-emerald-400 font-semibold">100% SHIELDED</span>
        </div>
      </div>

      {/* CARD 4: Response Coverage */}
      <div className="noir-card rounded-lg p-4 relative overflow-hidden group hover:border-white/[0.16] transition-all duration-150">
        <div className="flex items-center justify-between text-zinc-400 mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
            Response Coverage
          </span>
          <div className="p-1 rounded bg-white/[0.06] border border-white/[0.1] text-zinc-300">
            <MessageSquareCheck className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-2xl font-bold font-mono tracking-tight text-zinc-100">
            {aiReplyCoverage.coveragePercentage}%
          </span>
          <span className="text-[11px] font-mono text-zinc-400">
            Responded
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-300">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>Avg Latency: {aiReplyCoverage.avgResponseTime}</span>
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-400">
          <span>Pending Drafts: {aiReplyCoverage.pendingRepliesCount}</span>
          <span className="text-zinc-300 font-semibold">ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
