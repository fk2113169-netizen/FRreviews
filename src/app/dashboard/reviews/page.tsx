"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle2,
  MessageSquare,
  Filter,
  Check,
  Sliders,
} from "lucide-react";
import { cn, formatTimeAgo } from "@/lib/utils";
import { Review, ReplyTone } from "@/types";

export default function ReviewsPage() {
  const workspaceId = "ws-apex-dental";
  const [reviews, setReviews] = useState<Review[]>([]);
  const [, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState<number | "ALL">("ALL");
  const [filterStatus, setFilterStatus] = useState<string | "ALL">("ALL");

  // Selected review for response studio
  const [activeReview, setActiveReview] = useState<Review | null>(null);
  const [tone, setTone] = useState<ReplyTone>("executive");
  const [customInstructions, setCustomInstructions] = useState("");
  const [synthesizedText, setSynthesizedText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccessMessage, setPublishSuccessMessage] = useState<string | null>(null);

  // Load reviews on mount
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/reviews/list?workspaceId=${workspaceId}`);
        if (res.ok) {
          const data = await res.json();
          setReviews(data.reviews);
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Filtered reviews
  const filteredReviews = reviews.filter((r) => {
    if (filterRating !== "ALL" && r.rating !== filterRating) return false;
    if (filterStatus !== "ALL" && r.status !== filterStatus) return false;
    return true;
  });

  function handleOpenStudio(review: Review) {
    setActiveReview(review);
    setTone(review.reply_tone || "executive");
    setSynthesizedText(review.reply_text || review.ai_reply_draft || "");
    setCustomInstructions("");
    setPublishSuccessMessage(null);
  }

  async function handleGenerateDraft() {
    if (!activeReview) return;
    setIsGenerating(true);
    try {
      const res = await fetch("/api/reviews/generate-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewId: activeReview.id,
          tone,
          customInstructions,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSynthesizedText(data.generatedReply);
        setReviews((prev) =>
          prev.map((r) => (r.id === activeReview.id ? data.updatedReview : r))
        );
      }
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleApproveAndPublish() {
    if (!activeReview || !synthesizedText.trim()) return;
    setIsPublishing(true);
    try {
      const res = await fetch("/api/reviews/publish-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewId: activeReview.id,
          replyText: synthesizedText,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPublishSuccessMessage("Approved! Published directly to Google Maps Business Profile.");
        setReviews((prev) =>
          prev.map((r) => (r.id === activeReview.id ? data.review : r))
        );
        setActiveReview(data.review);
      }
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <div className="space-y-6 w-full max-w-[1536px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-zinc-100 tracking-tight">
              Reviews & Response Studio
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              SMART DRAFTS
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Review stream across all public channels with calibrated tone drafting and 1-click Google publishing.
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="flex items-center bg-white/[0.04] border border-white/[0.08] rounded p-1">
            <Filter className="w-3.5 h-3.5 text-zinc-500 ml-1.5 mr-1" />
            {(["ALL", 5, 4] as const).map((star) => (
              <button
                key={star}
                onClick={() => setFilterRating(star)}
                className={cn(
                  "px-2.5 py-1 rounded text-xs transition-colors",
                  filterRating === star
                    ? "bg-white/[0.08] text-zinc-100 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                {star === "ALL" ? "All Stars" : `${star}★`}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-white/[0.04] border border-white/[0.08] rounded p-1">
            {(["ALL", "REQUIRES_REPLY", "REPLIED"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={cn(
                  "px-2.5 py-1 rounded text-xs transition-colors",
                  filterStatus === st
                    ? "bg-white/[0.08] text-zinc-100 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                {st === "ALL"
                  ? "All Status"
                  : st === "REQUIRES_REPLY"
                  ? "Pending Reply"
                  : "Replied"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Stream & Response Studio Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Review Cards Stream */}
        <div className="lg:col-span-7 space-y-3">
          {filteredReviews.length === 0 ? (
            <div className="noir-card rounded-lg p-8 text-center text-xs font-mono text-zinc-500">
              No reviews match the selected filter criteria.
            </div>
          ) : (
            filteredReviews.map((rev) => {
              const isSelected = activeReview?.id === rev.id;

              return (
                <div
                  key={rev.id}
                  onClick={() => handleOpenStudio(rev)}
                  className={cn(
                    "noir-card-interactive rounded-lg p-4 cursor-pointer relative group transition-all",
                    isSelected
                      ? "border-white/[0.2] bg-[#12161F]"
                      : "hover:border-white/[0.14]"
                  )}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-zinc-300 font-mono text-xs font-bold overflow-hidden">
                        {rev.author_photo_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={rev.author_photo_url}
                            alt={rev.author_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          rev.author_name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                          <span>{rev.author_name}</span>
                          <span className="text-[10px] font-mono text-zinc-400 font-normal">
                            • {rev.source}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-400 text-xs">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <span key={i}>★</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-zinc-400">
                        {formatTimeAgo(rev.created_at)}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded uppercase font-semibold",
                          rev.status === "REPLIED"
                            ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                            : "bg-amber-500/10 border border-amber-500/30 text-amber-300"
                        )}
                      >
                        {rev.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed font-sans pl-10">
                    &quot;{rev.text}&quot;
                  </p>

                  {/* Published reply or draft snippet */}
                  {rev.reply_text ? (
                    <div className="mt-3 ml-10 p-2.5 rounded bg-white/[0.02] border border-white/[0.06] text-[11px] text-zinc-300">
                      <div className="text-[10px] font-mono text-emerald-400 mb-0.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Published to Google Maps:</span>
                      </div>
                      <p className="italic font-sans text-zinc-300">
                        {rev.reply_text}
                      </p>
                    </div>
                  ) : rev.ai_reply_draft ? (
                    <div className="mt-3 ml-10 p-2.5 rounded bg-white/[0.03] border border-white/[0.08] text-[11px] text-zinc-300 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-300">
                        <MessageSquare className="w-3 h-3 text-zinc-400" />
                        <span>Draft Prepared: &quot;{rev.ai_reply_draft.slice(0, 48)}...&quot;</span>
                      </div>
                      <span className="text-[10px] font-mono text-sky-400 group-hover:underline">
                        Review & Publish →
                      </span>
                    </div>
                  ) : (
                    <div className="mt-2 ml-10 text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      <span>Click to prepare response draft</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right: Response Studio Panel */}
        <div className="lg:col-span-5 noir-card rounded-lg p-5 space-y-4 sticky top-20 self-start">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded bg-white/[0.06] border border-white/[0.1] text-zinc-300">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">
                  Response Studio
                </h3>
                <div className="text-[10px] font-mono text-zinc-400">
                  Context-Aware Reply Generator
                </div>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-400">
              READY
            </span>
          </div>

          {!activeReview ? (
            <div className="py-16 text-center text-xs font-mono text-zinc-500 space-y-2">
              <MessageSquare className="w-8 h-8 text-zinc-700 mx-auto" />
              <p>Select any review from the inbox to calibrate and draft a professional response.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Selected Review Summary */}
              <div className="p-3 rounded bg-[#08090D] border border-white/[0.08] text-xs">
                <div className="flex items-center justify-between text-zinc-400 text-[10px] font-mono mb-1">
                  <span>Author: {activeReview.author_name}</span>
                  <span className="text-amber-400">{activeReview.rating}★ Rating</span>
                </div>
                <p className="text-zinc-300 italic text-[11px] line-clamp-2">
                  &quot;{activeReview.text}&quot;
                </p>
              </div>

              {/* Tone Calibration Controls */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5 flex items-center justify-between">
                  <span>Tone Profile</span>
                  <Sliders className="w-3 h-3 text-zinc-400" />
                </label>
                <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setTone("executive")}
                    className={cn(
                      "p-2 rounded border text-center transition-colors text-[10.5px]",
                      tone === "executive"
                        ? "bg-white/[0.08] border-white/[0.2] text-white font-semibold"
                        : "bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]"
                    )}
                  >
                    <div>Executive</div>
                    <div className="text-[9px] text-zinc-500 font-normal">Concise</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTone("warm")}
                    className={cn(
                      "p-2 rounded border text-center transition-colors text-[10.5px]",
                      tone === "warm"
                        ? "bg-white/[0.08] border-white/[0.2] text-white font-semibold"
                        : "bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]"
                    )}
                  >
                    <div>Warm</div>
                    <div className="text-[9px] text-zinc-500 font-normal">Empathetic</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTone("deescalation")}
                    className={cn(
                      "p-2 rounded border text-center transition-colors text-[10.5px]",
                      tone === "deescalation"
                        ? "bg-white/[0.08] border-white/[0.2] text-white font-semibold"
                        : "bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]"
                    )}
                  >
                    <div>De-escalate</div>
                    <div className="text-[9px] text-zinc-500 font-normal">Accountable</div>
                  </button>
                </div>
              </div>

              {/* Custom instructions prompt */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Custom Guidance (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acknowledge hygienist Sarah, mention insurance update"
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
                />
              </div>

              {/* Generate Draft Button */}
              <button
                onClick={handleGenerateDraft}
                disabled={isGenerating}
                className="w-full py-2 px-3 rounded bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.12] text-zinc-100 font-medium text-xs transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isGenerating ? "Synthesizing Draft..." : "Generate Response Draft"}</span>
              </button>

              {/* Response Draft Editor */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Response Text (Editable)
                </label>
                <textarea
                  rows={4}
                  value={synthesizedText}
                  onChange={(e) => setSynthesizedText(e.target.value)}
                  placeholder="Draft will appear here, or type your response directly..."
                  className="w-full bg-[#08090D] border border-white/[0.08] rounded p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Approve & Publish Button */}
              <button
                onClick={handleApproveAndPublish}
                disabled={isPublishing || !synthesizedText.trim()}
                className="w-full py-2.5 px-4 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>
                  {isPublishing
                    ? "Publishing to Google..."
                    : "Approve & Publish to Google Maps"}
                </span>
              </button>

              {publishSuccessMessage && (
                <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{publishSuccessMessage}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
