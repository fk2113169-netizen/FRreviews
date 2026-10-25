"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Building,
  ExternalLink,
  Key,
  Save,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import { Workspace, ReplyTone } from "@/types";

export default function SettingsPage() {
  const workspaceId = "ws-apex-dental";
  const [, setWorkspace] = useState<Workspace | null>(null);
  const [, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form states
  const [businessName, setBusinessName] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [reviewUrl, setReviewUrl] = useState("");
  const [fallbackPhone, setFallbackPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [smsSenderName, setSmsSenderName] = useState("");
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [replyTone, setReplyTone] = useState<ReplyTone>("executive");
  const [thresholdStars, setThresholdStars] = useState(4);
  const [customPrompt, setCustomPrompt] = useState("");

  // API Credentials state (masked)
  const [twilioSid, setTwilioSid] = useState("AC9841f82903bb108239014");
  const [openAiKey, setOpenAiKey] = useState("sk-proj-••••••••••••••••");
  const [googleStatus] = useState("CONNECTED_VERIFIED");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/workspace/stats?workspaceId=${workspaceId}`);
        if (res.ok) {
          const data = await res.json();
          const ws: Workspace = data.workspace;
          setWorkspace(ws);
          setBusinessName(ws.name);
          setPlaceId(ws.google_place_id || "");
          setReviewUrl(ws.google_review_url || "");
          setFallbackPhone(ws.fallback_phone || "");
          setOwnerEmail(ws.owner_email || "");
          setSmsSenderName(ws.settings?.sms_sender_name || "");
          setAutoReplyEnabled(ws.settings?.auto_reply_enabled ?? true);
          setReplyTone(ws.settings?.reply_tone || "executive");
          setThresholdStars(ws.settings?.threshold_stars_public || 4);
          setCustomPrompt(ws.settings?.custom_prompt_instructions || "");
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/workspace/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: workspaceId,
          name: businessName,
          google_place_id: placeId,
          google_review_url:
            reviewUrl ||
            `https://search.google.com/local/writereview?placeid=${placeId}`,
          fallback_phone: fallbackPhone,
          owner_email: ownerEmail,
          settings: {
            auto_reply_enabled: autoReplyEnabled,
            reply_tone: replyTone,
            threshold_stars_public: thresholdStars,
            sms_sender_name: smsSenderName,
            custom_prompt_instructions: customPrompt,
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  }

  function handleGenerateReviewUrlFromPlaceId() {
    if (!placeId) return;
    const generated = `https://search.google.com/local/writereview?placeid=${placeId}`;
    setReviewUrl(generated);
  }

  return (
    <div className="space-y-6 w-full max-w-[1536px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-zinc-100 tracking-tight flex items-center gap-2">
              <Settings className="w-5 h-5 text-zinc-400" />
              <span>Business Settings & Parameters</span>
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-400">
              CONFIGURED
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Manage your Google Place ID, Smart Shield threshold rules, Twilio dispatch, and response tone calibrations.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-4 py-2 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center gap-2 transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? "Saving..." : "Save Settings"}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-300 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>Workspace profile and Smart Shield rules saved successfully.</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Section 1: Business Identity & Google Integration */}
        <div className="noir-card rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <Building className="w-4 h-4 text-zinc-400" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Business Identity & Google Maps Integration
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Legal Business / Practice Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Executive Owner Email
              </label>
              <input
                type="email"
                required
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
              />
            </div>
          </div>

          {/* Google Place ID with Helper */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-mono uppercase text-zinc-400">
                Official Google Maps Place ID
              </label>
              <button
                type="button"
                onClick={handleGenerateReviewUrlFromPlaceId}
                className="text-[10px] font-mono text-zinc-400 hover:text-zinc-200 underline"
              >
                Auto-generate direct review URL
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="ChIJN1t_tDeuEmsRUsoyG83frY4"
                value={placeId}
                onChange={(e) => setPlaceId(e.target.value)}
                className="flex-1 bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
              />
              <a
                href={`https://search.google.com/local/writereview?placeid=${placeId}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-mono text-zinc-300 flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                <span>Test Link</span>
              </a>
            </div>
            <p className="text-[10px] text-zinc-500">
              When customers rate 4 or 5 stars on the Smart Shield, they are redirected directly to this Place ID.
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              Direct Google Maps Review URL
            </label>
            <input
              type="text"
              value={reviewUrl}
              onChange={(e) => setReviewUrl(e.target.value)}
              className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
            />
          </div>
        </div>

        {/* Section 2: Smart Shield Routing Rules */}
        <div className="noir-card rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Smart Shield Decision Thresholds
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Minimum Stars for Public Google Redirect
              </label>
              <select
                value={thresholdStars}
                onChange={(e) => setThresholdStars(parseInt(e.target.value, 10))}
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
              >
                <option value={4}>4 Stars and Above (Recommended)</option>
                <option value={5}>Strict 5 Stars Only</option>
              </select>
              <div className="text-[10px] text-zinc-500 mt-1">
                Any rating below this threshold is immediately intercepted into the private executive desk.
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Emergency Escalation Phone (SMS Alerts)
              </label>
              <input
                type="text"
                placeholder="+1 (415) 890-3412"
                value={fallbackPhone}
                onChange={(e) => setFallbackPhone(e.target.value)}
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
              />
              <div className="text-[10px] text-zinc-500 mt-1">
                Receives instant SMS alerts when a 1–3 star complaint is intercepted.
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Response Calibration */}
        <div className="noir-card rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <MessageSquare className="w-4 h-4 text-zinc-300" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Response Tone Calibration
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Default Reply Tone Calibration
              </label>
              <select
                value={replyTone}
                onChange={(e) => setReplyTone(e.target.value as ReplyTone)}
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
              >
                <option value="executive">Executive & Concise (Clinical & High-Precision)</option>
                <option value="warm">Warm & Local (Empathetic & Personalized)</option>
                <option value="deescalation">De-escalation & Damage Control</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                SMS Sender ID / Brand Tag
              </label>
              <input
                type="text"
                value={smsSenderName}
                onChange={(e) => setSmsSenderName(e.target.value)}
                placeholder="e.g. Apex Dental"
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              Custom Business Instructions
            </label>
            <textarea
              rows={3}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="e.g. Always emphasize our commitment to painless treatments and state-of-the-art diagnostic scans."
              className="w-full bg-[#08090D] border border-white/[0.08] rounded p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 resize-none font-sans"
            />
          </div>
        </div>

        {/* Section 4: API Keys & Gateways */}
        <div className="noir-card rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <Key className="w-4 h-4 text-zinc-400" />
            <h3 className="text-sm font-semibold text-zinc-100">
              API Keys & Integration Gateways
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Twilio Account SID
              </label>
              <input
                type="text"
                value={twilioSid}
                onChange={(e) => setTwilioSid(e.target.value)}
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                OpenAI / Gemini API Key
              </label>
              <input
                type="text"
                value={openAiKey}
                onChange={(e) => setOpenAiKey(e.target.value)}
                className="w-full bg-[#08090D] border border-white/[0.08] rounded px-3 py-2 text-xs text-zinc-200 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="p-3 rounded bg-white/[0.02] border border-white/[0.08] flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="text-zinc-300">Google Business Profile OAuth:</span>
            </div>
            <span className="text-emerald-400 font-semibold">{googleStatus}</span>
          </div>
        </div>
      </form>
    </div>
  );
}
