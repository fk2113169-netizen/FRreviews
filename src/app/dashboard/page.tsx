import { store } from "@/lib/store";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { TelemetryChart } from "@/components/dashboard/TelemetryChart";
import {
  ShieldCheck,
  ShieldAlert,
  Star,
  ExternalLink,
  Send,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { formatTimeAgo } from "@/lib/utils";

export default async function DashboardPage() {
  const workspaceId = "ws-apex-dental";
  const stats = await store.getStats(workspaceId);
  const reviews = await store.getReviews(workspaceId);
  const intercepts = await store.getPrivateFeedback(workspaceId);

  const recentReviews = reviews.slice(0, 4);
  const recentIntercepts = intercepts.slice(0, 3);

  return (
    <div className="space-y-6 w-full max-w-[1536px] mx-auto">
      {/* Top Banner: Telemetry Status */}
      <div className="noir-panel rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-semibold text-zinc-100 tracking-tight">
              Apex Dental Studio — Reputation Command Center
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              SMART SHIELD V2.4 ACTIVE
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time Google review routing, response drafting, and shielded customer complaint triage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/r/elena9011"
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-mono text-zinc-300 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            <span>Test Live Portal</span>
          </Link>
        </div>
      </div>

      {/* 4 HIGH-DENSITY KPI METRIC CARDS */}
      <KpiCards stats={stats} />

      {/* 14-DAY TELEMETRY CHART */}
      <TelemetryChart metrics={stats.dailyMetrics} />

      {/* CONVERSION PIPELINE VISUALIZER */}
      <div className="noir-card rounded-lg p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Reputation Routing Pipeline
            </h3>
            <p className="text-xs text-zinc-400">
              Deterministic routing logic flow for incoming customer touchpoints
            </p>
          </div>
          <span className="text-[10px] font-mono text-zinc-400">
            ZERO GOOGLE LEAKAGE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
          {/* Stage 1 */}
          <div className="p-3 rounded bg-white/[0.02] border border-white/[0.08] space-y-1.5">
            <div className="text-[10px] text-zinc-400 flex items-center justify-between">
              <span>01. INGEST & DISPATCH</span>
              <Send className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <div className="text-lg font-bold text-zinc-100">1,420 Invites</div>
            <div className="text-[10px] text-zinc-400">
              POS Webhooks & Direct SMS
            </div>
          </div>

          {/* Stage 2 */}
          <div className="p-3 rounded bg-white/[0.02] border border-white/[0.08] space-y-1.5">
            <div className="text-[10px] text-zinc-400 flex items-center justify-between">
              <span>02. CUSTOMER CLICK</span>
              <span className="text-sky-400">83.1%</span>
            </div>
            <div className="text-lg font-bold text-sky-400">1,180 Engaged</div>
            <div className="text-[10px] text-zinc-400">
              Micro-page accessed
            </div>
          </div>

          {/* Stage 3: High Stars */}
          <div className="p-3 rounded bg-emerald-500/5 border border-emerald-500/20 space-y-1.5">
            <div className="text-[10px] text-emerald-400 flex items-center justify-between">
              <span>03. 4-5★ TO GOOGLE</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-lg font-bold text-emerald-400">971 Reviews</div>
            <div className="text-[10px] text-emerald-400/80">
              Direct deep link to Google Maps
            </div>
          </div>

          {/* Stage 4: Low Stars */}
          <div className="p-3 rounded bg-red-500/5 border border-red-500/20 space-y-1.5">
            <div className="text-[10px] text-red-400 flex items-center justify-between">
              <span>04. 1-3★ SHIELDED</span>
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            </div>
            <div className="text-lg font-bold text-red-400">42 Intercepted</div>
            <div className="text-[10px] text-red-400/80">
              Private Executive Resolution
            </div>
          </div>
        </div>
      </div>

      {/* TWO-COLUMN ACTIVITY MATRIX: RECENT GOOGLE REVIEWS & SHIELDED INTERCEPTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recent Google Reviews with Response Status */}
        <div className="lg:col-span-7 noir-card rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Recent Google Reviews</span>
              </h3>
              <p className="text-xs text-zinc-400">
                Live stream of public feedback and response drafts
              </p>
            </div>
            <Link
              href="/dashboard/reviews"
              className="text-xs font-mono text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
            >
              <span>View All Inbox</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3.5 rounded bg-white/[0.02] border border-white/[0.08] space-y-2 hover:border-white/[0.14] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-zinc-200">
                      {rev.author_name}
                    </span>
                    <div className="flex text-amber-400 text-xs">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                    <span>{formatTimeAgo(rev.created_at)}</span>
                    <span
                      className={
                        rev.status === "REPLIED"
                          ? "px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-300 border border-white/[0.1]"
                      }
                    >
                      {rev.status}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-zinc-300 line-clamp-2">
                  &quot;{rev.text}&quot;
                </p>

                {rev.reply_text ? (
                  <div className="p-2 rounded bg-white/[0.02] border border-white/[0.06] text-[11px] text-zinc-400">
                    <div className="text-[10px] font-mono text-emerald-400 mb-0.5 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      <span>Published to Google Maps:</span>
                    </div>
                    <p className="italic text-zinc-300">{rev.reply_text}</p>
                  </div>
                ) : rev.ai_reply_draft ? (
                  <div className="p-2 rounded bg-white/[0.03] border border-white/[0.08] text-[11px] text-zinc-300">
                    <div className="text-[10px] font-mono text-zinc-400 mb-0.5 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      <span>Response Draft Prepared (Pending Approval):</span>
                    </div>
                    <p className="italic text-zinc-300">{rev.ai_reply_draft}</p>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Shielded Negative Intercepts (Executive Triage) */}
        <div className="lg:col-span-5 noir-card rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                <span>Shielded Intercepts</span>
              </h3>
              <p className="text-xs text-zinc-400">
                1–3 star private complaints caught before Google
              </p>
            </div>
            <Link
              href="/dashboard/intercepts"
              className="text-xs font-mono text-red-400 hover:text-red-300 flex items-center gap-1"
            >
              <span>Triage Desk</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentIntercepts.map((pf) => (
              <div
                key={pf.id}
                className="p-3.5 rounded bg-red-500/[0.03] border border-red-500/20 space-y-2 hover:border-red-500/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-zinc-200">
                      {pf.customer_name}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-red-500/20 text-red-400">
                      {pf.rating}★
                    </span>
                  </div>
                  <span
                    className={
                      pf.resolution_status === "RESOLVED"
                        ? "text-[10px] font-mono text-emerald-400"
                        : "text-[10px] font-mono text-amber-400"
                    }
                  >
                    {pf.resolution_status}
                  </span>
                </div>

                <div className="text-[10px] font-mono text-zinc-400">
                  Category: <span className="text-zinc-300">{pf.category}</span> • Contact:{" "}
                  <span className="text-zinc-300">{pf.customer_contact}</span>
                </div>

                <p className="text-xs text-zinc-300 line-clamp-2">
                  &quot;{pf.message}&quot;
                </p>

                {pf.internal_notes && (
                  <div className="text-[10px] font-mono text-emerald-400/90 bg-emerald-500/5 p-1.5 rounded border border-emerald-500/20">
                    Resolution: {pf.internal_notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
