"use client";

import { useState, useEffect } from "react";
import {
  ShieldAlert,
  Phone,
  CheckCircle2,
  FileEdit,
} from "lucide-react";
import { cn, formatTimeAgo } from "@/lib/utils";
import { PrivateFeedback, ResolutionStatus } from "@/types";

export default function InterceptsPage() {
  const workspaceId = "ws-apex-dental";
  const [feedbackList, setFeedbackList] = useState<PrivateFeedback[]>([]);
  const [selectedFeedback, setSelectedFeedback] = useState<PrivateFeedback | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<ResolutionStatus>("OPEN");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/feedback/list?workspaceId=${workspaceId}`);
        if (res.ok) {
          const data = await res.json();
          setFeedbackList(data.feedback);
          if (data.feedback.length > 0) {
            setSelectedFeedback(data.feedback[0]);
            setNotes(data.feedback[0].internal_notes || "");
            setStatus(data.feedback[0].resolution_status);
          }
        }
      } catch {
        // Fallback
      }
    }
    load();
  }, []);

  function handleSelect(item: PrivateFeedback) {
    setSelectedFeedback(item);
    setNotes(item.internal_notes || "");
    setStatus(item.resolution_status);
    setSaveMessage(null);
  }

  async function handleSaveResolution() {
    if (!selectedFeedback) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/feedback/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedFeedback.id,
          resolutionStatus: status,
          internalNotes: notes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveMessage("Resolution status and executive notes updated.");
        setSelectedFeedback(data.feedback);
        setFeedbackList((prev) =>
          prev.map((f) => (f.id === selectedFeedback.id ? data.feedback : f))
        );
      }
    } finally {
      setSaving(false);
    }
  }

  const openCount = feedbackList.filter((f) => f.resolution_status === "OPEN").length;
  const inProgressCount = feedbackList.filter((f) => f.resolution_status === "IN_PROGRESS").length;
  const resolvedCount = feedbackList.filter((f) => f.resolution_status === "RESOLVED").length;

  return (
    <div className="space-y-6 w-full max-w-[1536px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-400" />
              <span>Shielded Negative Intercepts (Executive Triage)</span>
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 border border-red-800 text-red-400">
              100% PRIVATE • ZERO GOOGLE LEAKAGE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Every 1–3 star rating caught by the Smart Shield router lands here immediately, protecting public Google star averages.
          </p>
        </div>

        {/* Triage Stats Pills */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1 rounded bg-red-950/60 border border-red-800/80 text-red-300">
            Open: <strong className="text-red-200">{openCount}</strong>
          </div>
          <div className="px-3 py-1 rounded bg-amber-950/60 border border-amber-800/80 text-amber-300">
            In Progress: <strong className="text-amber-200">{inProgressCount}</strong>
          </div>
          <div className="px-3 py-1 rounded bg-emerald-950/60 border border-emerald-800/80 text-emerald-300">
            Resolved: <strong className="text-emerald-200">{resolvedCount}</strong>
          </div>
        </div>
      </div>

      {/* Main Split: Triage List & Incident Resolution Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Complaint Stream */}
        <div className="lg:col-span-6 space-y-3">
          {feedbackList.length === 0 ? (
            <div className="noir-card rounded-lg p-8 text-center text-xs font-mono text-slate-500">
              No private complaints currently logged.
            </div>
          ) : (
            feedbackList.map((item) => {
              const isSelected = selectedFeedback?.id === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className={cn(
                    "noir-card-interactive rounded-lg p-4 cursor-pointer relative group transition-all",
                    isSelected
                      ? "border-red-500/60 bg-[#161014] shadow-[0_0_20px_rgba(239,68,68,0.12)]"
                      : "hover:border-slate-700"
                  )}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">
                          {item.customer_name}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-red-950 border border-red-800 text-red-400 font-bold">
                          {item.rating}★ Rating
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        Category: <span className="text-slate-300">{item.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-slate-400">
                        {formatTimeAgo(item.created_at)}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded uppercase font-semibold",
                          item.resolution_status === "RESOLVED"
                            ? "bg-emerald-950/80 border border-emerald-800 text-emerald-400"
                            : item.resolution_status === "IN_PROGRESS"
                            ? "bg-amber-950/80 border border-amber-800 text-amber-400"
                            : "bg-red-950/80 border border-red-800 text-red-400 animate-pulse"
                        )}
                      >
                        {item.resolution_status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    &quot;{item.message}&quot;
                  </p>

                  <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Contact: {item.customer_contact}</span>
                    <span className="text-red-400 group-hover:underline">
                      Triage Ticket →
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Incident Resolution Drawer */}
        <div className="lg:col-span-6 noir-card rounded-lg p-5 space-y-4 sticky top-20 self-start">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded bg-red-950 border border-red-800 text-red-400">
                <FileEdit className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Incident Resolution Workspace
                </h3>
                <div className="text-[10px] font-mono text-slate-400">
                  Direct management accountability
                </div>
              </div>
            </div>
            {selectedFeedback && (
              <span className="text-[10px] font-mono text-slate-500">
                ID: {selectedFeedback.id}
              </span>
            )}
          </div>

          {!selectedFeedback ? (
            <div className="py-16 text-center text-xs font-mono text-slate-500">
              Select an incident from the triage desk to review complaint details and log remediation.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Patient Contact Strip */}
              <div className="p-3 rounded bg-[#07090E] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">
                    {selectedFeedback.customer_name}
                  </span>
                  <span className="text-red-400 font-mono text-[11px] font-bold">
                    {selectedFeedback.rating}★ Intercepted
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-mono flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-sky-400" />
                    <span>{selectedFeedback.customer_contact}</span>
                  </div>
                  <div>
                    Sentiment: <strong className="text-red-300">{selectedFeedback.sentiment}</strong>
                  </div>
                </div>
              </div>

              {/* Full Patient Complaint Text */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Private Customer Message
                </label>
                <div className="p-3 rounded bg-slate-900 border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans">
                  &quot;{selectedFeedback.message}&quot;
                </div>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
                  Resolution Lifecycle Status
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  {(["OPEN", "IN_PROGRESS", "RESOLVED"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={cn(
                        "py-2 rounded border text-center transition-colors font-medium",
                        status === st
                          ? st === "RESOLVED"
                            ? "bg-emerald-950 border-emerald-500 text-emerald-300"
                            : st === "IN_PROGRESS"
                            ? "bg-amber-950 border-amber-500 text-amber-300"
                            : "bg-red-950 border-red-500 text-red-300"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Executive Remediation Notes */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Internal Executive Action Notes
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record call summary, apology credit applied, or staff retraining steps taken..."
                  className="w-full bg-[#07090E] border border-slate-800 rounded p-2.5 text-xs text-slate-200 focus:outline-none focus:border-red-500 resize-none font-sans"
                />
              </div>

              {/* Save Button */}
              <button
                onClick={handleSaveResolution}
                disabled={saving}
                className="w-full py-2.5 px-4 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? "Saving Resolution..." : "Save Resolution Record"}</span>
              </button>

              {saveMessage && (
                <div className="p-3 rounded bg-emerald-950/60 border border-emerald-800 text-xs font-mono text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{saveMessage}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
