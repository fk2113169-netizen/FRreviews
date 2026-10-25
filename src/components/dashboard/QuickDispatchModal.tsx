"use client";

import { useState } from "react";
import {
  X,
  Send,
  CheckCircle2,
  Copy,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  onDispatched?: () => void;
}

export function QuickDispatchModal({
  isOpen,
  onClose,
  workspaceId,
  onDispatched,
}: QuickDispatchModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [channel, setChannel] = useState<"SMS" | "WHATSAPP" | "EMAIL">("SMS");
  const [loading, setLoading] = useState(false);
  const [dispatchedData, setDispatchedData] = useState<{
    smartShieldUrl: string;
    shortCode: string;
    previewMessage: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName || !customerContact) return;

    setLoading(true);
    try {
      const res = await fetch("/api/v1/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          customerName,
          customerContact,
          channel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setDispatchedData({
          smartShieldUrl: data.smartShieldUrl,
          shortCode: data.shortCode,
          previewMessage: data.simulatedDispatch.previewMessage,
        });
        if (onDispatched) onDispatched();
      }
    } catch {
      // Error
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!dispatchedData) return;
    navigator.clipboard.writeText(dispatchedData.smartShieldUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleReset() {
    setCustomerName("");
    setCustomerContact("");
    setDispatchedData(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#0D1117] border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-[#07090E] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-sky-950 border border-sky-800/60 text-sky-400">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-slate-100">
                INSTANT REVIEW INVITATION
              </div>
              <div className="text-[10px] text-slate-400">
                Smart Shield Personalized Dispatch
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          {!dispatchedData ? (
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Recipient Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan Hayes"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#07090E] border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Phone Number or Email
                </label>
                <input
                  type="text"
                  required
                  placeholder="+1 (415) 555-0199 or name@example.com"
                  value={customerContact}
                  onChange={(e) => setCustomerContact(e.target.value)}
                  className="w-full bg-[#07090E] border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Channel Gateway
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["SMS", "WHATSAPP", "EMAIL"] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setChannel(ch)}
                      className={cn(
                        "py-2 rounded text-xs font-mono font-medium border transition-colors",
                        channel === ch
                          ? "bg-sky-950 border-sky-500 text-sky-300"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                      )}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{loading ? "Transmitting..." : "Send Review Invitation"}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>

              <div className="text-xs font-mono font-bold text-emerald-400">
                DISPATCHED SUCCESSFULLY
              </div>
              <p className="text-xs text-slate-300">
                Invitation link generated with Smart Shield protection.
              </p>

              <div className="p-3 rounded bg-[#07090E] border border-slate-800 text-left font-mono text-xs">
                <div className="text-[10px] text-slate-400 mb-1 uppercase">Unique Tracking URL:</div>
                <div className="text-sky-400 break-all select-all">
                  {dispatchedData.smartShieldUrl}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex-1 py-2 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200 flex items-center justify-center gap-1.5 border border-slate-700"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? "Copied Link!" : "Copy Link"}</span>
                </button>

                <a
                  href={dispatchedData.smartShieldUrl}
                  target="_blank"
                  className="flex-1 py-2 rounded bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Gateway</span>
                </a>
              </div>

              <button
                onClick={handleReset}
                className="text-xs text-slate-400 hover:text-slate-200 underline pt-2"
              >
                Dispatch another invite
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
