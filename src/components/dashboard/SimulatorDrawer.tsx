"use client";

import { useState } from "react";
import {
  X,
  Play,
  RotateCcw,
  ShieldAlert,
  Send,
  Star,
  CheckCircle2,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SimulatorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  onSuccessTrigger?: () => void;
}

export function SimulatorDrawer({
  isOpen,
  onClose,
  workspaceId,
  onSuccessTrigger,
}: SimulatorDrawerProps) {
  const [activeTab, setActiveTab] = useState<"review" | "sms" | "intercept">("review");
  const [simStar, setSimStar] = useState<number>(5);
  const [simAuthor, setSimAuthor] = useState("Alexander Wright");
  const [simText, setSimText] = useState(
    "Remarkable clinical experience. Dr. Chen and staff were punctual, gentle, and the facility is state-of-the-art."
  );

  // SMS Simulator fields
  const [smsName, setSmsName] = useState("Julian Reynolds");
  const [smsPhone, setSmsPhone] = useState("+1 (415) 555-8932");

  // Intercept fields
  const [interceptName, setInterceptName] = useState("Clara Higgins");
  const [interceptRating, setInterceptRating] = useState<number>(2);
  const [interceptMessage, setInterceptMessage] = useState(
    "Waited 40 minutes in the operatory before anyone checked on me. Extremely frustrated."
  );

  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<{
    success: boolean;
    message: string;
    payload?: unknown;
  } | null>(null);

  if (!isOpen) return null;

  async function handleTriggerReview() {
    setLoading(true);
    setLastResult(null);
    try {
      const res = await fetch("/api/simulator/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TRIGGER_GOOGLE_REVIEW",
          workspaceId,
          authorName: simAuthor,
          rating: simStar,
          text: simText,
        }),
      });
      const data = await res.json();
      setLastResult({
        success: data.success,
        message: data.message || "Simulated review triggered",
        payload: data.review,
      });
      if (onSuccessTrigger) onSuccessTrigger();
    } catch {
      setLastResult({ success: false, message: "Simulation trigger failed" });
    } finally {
      setLoading(false);
    }
  }

  async function handleTriggerSms() {
    setLoading(true);
    setLastResult(null);
    try {
      const res = await fetch("/api/simulator/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TRIGGER_DISPATCH",
          workspaceId,
          authorName: smsName,
          customerContact: smsPhone,
        }),
      });
      const data = await res.json();
      setLastResult({
        success: data.success,
        message: data.message,
        payload: data.request,
      });
      if (onSuccessTrigger) onSuccessTrigger();
    } catch {
      setLastResult({ success: false, message: "SMS dispatch trigger failed" });
    } finally {
      setLoading(false);
    }
  }

  async function handleTriggerIntercept() {
    setLoading(true);
    setLastResult(null);
    try {
      const res = await fetch("/api/simulator/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TRIGGER_INTERCEPT",
          workspaceId,
          authorName: interceptName,
          rating: interceptRating,
          text: interceptMessage,
        }),
      });
      const data = await res.json();
      setLastResult({
        success: data.success,
        message: data.message,
        payload: data.feedback,
      });
      if (onSuccessTrigger) onSuccessTrigger();
    } catch {
      setLastResult({ success: false, message: "Intercept trigger failed" });
    } finally {
      setLoading(false);
    }
  }

  async function handleResetDemo() {
    setLoading(true);
    try {
      await fetch("/api/simulator/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESET_DATA",
          workspaceId,
        }),
      });
      setLastResult({
        success: true,
        message: "Reset demo dataset to initial telemetry state.",
      });
      if (onSuccessTrigger) onSuccessTrigger();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-all duration-200">
      <div className="w-full max-w-md bg-[#0E1117] border-l border-white/[0.08] h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-150">
        {/* Header */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between bg-[#08090D]">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded bg-white/[0.06] border border-white/[0.08] text-zinc-300">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-zinc-100 flex items-center gap-1.5">
                <span>EVENT SIMULATOR DRAWER</span>
              </div>
              <div className="text-[10px] text-zinc-400">
                Interactive real-time event generator
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-white/[0.08] bg-[#0A0C10] text-xs">
          <button
            onClick={() => setActiveTab("review")}
            className={cn(
              "flex-1 py-2.5 px-3 font-medium transition-colors border-b-2 flex items-center justify-center gap-1.5",
              activeTab === "review"
                ? "border-sky-400 text-sky-400 bg-white/[0.02]"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            )}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Google Review</span>
          </button>
          <button
            onClick={() => setActiveTab("sms")}
            className={cn(
              "flex-1 py-2.5 px-3 font-medium transition-colors border-b-2 flex items-center justify-center gap-1.5",
              activeTab === "sms"
                ? "border-sky-400 text-sky-400 bg-white/[0.02]"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            )}
          >
            <Send className="w-3.5 h-3.5" />
            <span>SMS Dispatch</span>
          </button>
          <button
            onClick={() => setActiveTab("intercept")}
            className={cn(
              "flex-1 py-2.5 px-3 font-medium transition-colors border-b-2 flex items-center justify-center gap-1.5",
              activeTab === "intercept"
                ? "border-red-400 text-red-400 bg-white/[0.02]"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            )}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Intercept Test</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {/* TAB 1: Incoming Google Review */}
          {activeTab === "review" && (
            <div className="space-y-4">
              <div className="p-3 rounded bg-white/[0.02] border border-white/[0.08] text-[11px] text-zinc-300">
                Simulate an incoming Google Business Profile review synced into FRreviews. Watch the response draft and dashboard rating velocity update.
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                  Star Rating (1 to 5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSimStar(s)}
                      className={cn(
                        "flex-1 py-2 rounded font-mono text-xs font-semibold transition-all border",
                        simStar === s
                          ? s >= 4
                            ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                            : "bg-red-500/20 border-red-500/40 text-red-300"
                          : "bg-white/[0.02] border-white/[0.08] text-zinc-400 hover:border-white/[0.14]"
                      )}
                    >
                      {s} ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1">
                  Customer / Reviewer Name
                </label>
                <input
                  type="text"
                  value={simAuthor}
                  onChange={(e) => setSimAuthor(e.target.value)}
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1">
                  Review Text
                </label>
                <textarea
                  rows={3}
                  value={simText}
                  onChange={(e) => setSimText(e.target.value)}
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 resize-none font-mono"
                />
              </div>

              <button
                onClick={handleTriggerReview}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{loading ? "Injecting Review..." : "Inject Simulated Review"}</span>
              </button>
            </div>
          )}

          {/* TAB 2: SMS Dispatch */}
          {activeTab === "sms" && (
            <div className="space-y-4">
              <div className="p-3 rounded bg-white/[0.02] border border-white/[0.08] text-[11px] text-zinc-300">
                Trigger a mock instant SMS invite to test the Smart Shield unique tracking link generation.
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1">
                  Patient / Client Name
                </label>
                <input
                  type="text"
                  value={smsName}
                  onChange={(e) => setSmsName(e.target.value)}
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1">
                  Mobile Phone / WhatsApp
                </label>
                <input
                  type="text"
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
                />
              </div>

              <button
                onClick={handleTriggerSms}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{loading ? "Dispatching..." : "Fire Simulated SMS Invite"}</span>
              </button>
            </div>
          )}

          {/* TAB 3: Intercept Test */}
          {activeTab === "intercept" && (
            <div className="space-y-4">
              <div className="p-3 rounded bg-red-500/10 border border-red-500/20 text-[11px] text-red-200">
                Simulate a customer rating 1–3 stars caught by the Smart Shield router, ensuring zero negative reviews reach Google Maps.
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                  Rating Intercepted (1 to 3 Stars)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3].map((r) => (
                    <button
                      key={r}
                      onClick={() => setInterceptRating(r)}
                      className={cn(
                        "flex-1 py-2 rounded font-mono text-xs font-semibold transition-all border",
                        interceptRating === r
                          ? "bg-red-500/20 border-red-500/40 text-red-300"
                          : "bg-white/[0.02] border-white/[0.08] text-zinc-400"
                      )}
                    >
                      {r} ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={interceptName}
                  onChange={(e) => setInterceptName(e.target.value)}
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-red-500/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1">
                  Private Complaint Message
                </label>
                <textarea
                  rows={3}
                  value={interceptMessage}
                  onChange={(e) => setInterceptMessage(e.target.value)}
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-red-500/50 resize-none font-mono"
                />
              </div>

              <button
                onClick={handleTriggerIntercept}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded bg-red-600 hover:bg-red-500 text-white font-medium text-xs transition-colors flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{loading ? "Capturing..." : "Trigger Shielded Intercept"}</span>
              </button>
            </div>
          )}

          {/* Feedback & Result Box */}
          {lastResult && (
            <div
              className={cn(
                "p-3 rounded text-xs border animate-in fade-in duration-150",
                lastResult.success
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-200"
                  : "bg-red-500/10 border-red-500/20 text-red-200"
              )}
            >
              <div className="flex items-center gap-1.5 font-medium mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{lastResult.message}</span>
              </div>
              {lastResult.payload ? (
                <pre className="font-mono text-[10px] bg-black/40 p-2 rounded overflow-x-auto text-zinc-300">
                  {JSON.stringify(lastResult.payload, null, 2)}
                </pre>
              ) : null}
            </div>
          )}
        </div>

        {/* Footer: Reset Dataset */}
        <div className="p-4 border-t border-white/[0.08] bg-[#08090D] flex items-center justify-between">
          <div className="text-[10px] font-mono text-zinc-400">
            DEMO MODE ACTIVE
          </div>
          <button
            onClick={handleResetDemo}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] px-2.5 py-1.5 rounded transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Dataset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
