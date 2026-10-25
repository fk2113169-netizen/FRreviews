"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Webhook,
  Play,
  Copy,
  CheckCircle2,
  Terminal,
  Code,
  RefreshCw,
} from "lucide-react";
import { cn, formatTimeAgo } from "@/lib/utils";
import { WebhookLog } from "@/types";

export default function WebhooksPage() {
  const workspaceId = "ws-apex-dental";
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(null);
  const [loading, setLoading] = useState(false);
  const [testFiring, setTestFiring] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const endpointUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/v1/webhooks/ingest/${workspaceId}`
      : `http://localhost:3000/api/v1/webhooks/ingest/${workspaceId}`;

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/webhooks/list?workspaceId=${workspaceId}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
        if (data.logs.length > 0) {
          setSelectedLog((prev) => prev || data.logs[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    let ignore = false;
    fetch(`/api/webhooks/list?workspaceId=${workspaceId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ignore && data?.logs) {
          setLogs(data.logs);
          if (data.logs.length > 0) {
            setSelectedLog((prev) => prev || data.logs[0]);
          }
        }
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [workspaceId]);

  async function handleFireTestWebhook() {
    setTestFiring(true);
    setTestResult(null);
    try {
      const res = await fetch(`/api/v1/webhooks/ingest/${workspaceId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "Stripe Checkout Live Simulator",
          type: "checkout.session.completed",
          data: {
            object: {
              customer_details: {
                name: "Dr. Jonathan Sterling",
                phone: "+1 (415) 555-0912",
                email: "jsterling@stanford.edu",
              },
              amount_total: 52000,
              currency: "usd",
            },
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestResult("Simulated Stripe webhook received. Review invite auto-dispatched!");
        await fetchLogs();
      }
    } finally {
      setTestFiring(false);
    }
  }

  function handleCopyEndpoint() {
    navigator.clipboard.writeText(endpointUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6 w-full max-w-[1536px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <Webhook className="w-5 h-5 text-sky-400" />
              <span>Universal Webhooks & API Telemetry</span>
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400">
              LISTENING (HTTP 200)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time payload inspection for automated point-of-sale triggers from Stripe, Square, and Shopify.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="p-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs transition-colors"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
          </button>

          <button
            onClick={handleFireTestWebhook}
            disabled={testFiring}
            className="px-3 py-1.5 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{testFiring ? "Firing Payload..." : "Fire Test POS Webhook"}</span>
          </button>
        </div>
      </div>

      {/* Webhook URL bar */}
      <div className="noir-panel rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-sky-950 border border-sky-800 text-sky-400">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Workspace Ingest URL (POST)
            </div>
            <div className="text-xs font-mono text-sky-300 font-semibold select-all break-all">
              {endpointUrl}
            </div>
          </div>
        </div>

        <button
          onClick={handleCopyEndpoint}
          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <Copy className="w-3 h-3" />
          <span>{copied ? "Copied Endpoint!" : "Copy Endpoint"}</span>
        </button>
      </div>

      {testResult && (
        <div className="p-3 rounded bg-emerald-950/60 border border-emerald-800 text-xs font-mono text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{testResult}</span>
        </div>
      )}

      {/* Stream Split: Logs List vs Payload Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Log Stream */}
        <div className="lg:col-span-5 space-y-2 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2">
            Incoming Webhook Events
          </div>

          {logs.map((log) => {
            const isSelected = selectedLog?.id === log.id;

            return (
              <div
                key={log.id}
                onClick={() => setSelectedLog(log)}
                className={cn(
                  "p-3 rounded-lg border cursor-pointer transition-all",
                  isSelected
                    ? "bg-[#111722] border-sky-500/70 shadow-sm"
                    : "bg-[#0D1117] border-slate-800 hover:border-slate-700"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-200 font-sans text-xs">
                    {log.source}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    200 {log.status}
                  </span>
                </div>
                <div className="text-[11px] text-sky-400">
                  {log.event_type}
                </div>
                <div className="text-[10px] text-slate-500 flex items-center justify-between mt-2 pt-1 border-t border-slate-800/60">
                  <span>IP: {log.ip_address || "127.0.0.1"}</span>
                  <span>{formatTimeAgo(log.created_at)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: JSON Payload Inspector */}
        <div className="lg:col-span-7 noir-card rounded-lg p-5 space-y-3 sticky top-20 self-start">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 font-mono text-xs">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4 text-purple-400" />
              <span className="font-bold text-slate-200">Raw Payload Telemetry</span>
            </div>
            {selectedLog && (
              <span className="text-[10px] text-slate-500">
                Event: {selectedLog.id}
              </span>
            )}
          </div>

          {!selectedLog ? (
            <div className="py-16 text-center text-xs font-mono text-slate-500">
              Select a webhook event to inspect the JSON payload.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-500">SOURCE PROVIDER</div>
                  <div className="text-slate-200 font-bold mt-0.5">{selectedLog.source}</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-500">RECEIVED TIMESTAMP</div>
                  <div className="text-slate-200 font-bold mt-0.5">{selectedLog.created_at}</div>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Validated Payload Body (JSON)
                </div>
                <pre className="p-3 rounded-lg bg-[#07090E] border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-96">
                  {JSON.stringify(selectedLog.payload, null, 2)}
                </pre>
              </div>

              <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-800/60 text-[11px] font-mono text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>Customer extracted & review invite auto-generated successfully.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
