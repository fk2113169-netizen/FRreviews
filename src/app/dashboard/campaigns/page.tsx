"use client";

import { useState } from "react";
import {
  Send,
  Upload,
  FileText,
  Webhook,
  Copy,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ContactRow {
  customerName: string;
  customerContact: string;
  channel: "SMS" | "WHATSAPP" | "EMAIL";
}

export default function CampaignsPage() {
  const workspaceId = "ws-apex-dental";
  const [activeTab, setActiveTab] = useState<"instant" | "csv" | "webhook">("instant");

  // Instant dispatch state
  const [singleName, setSingleName] = useState("");
  const [singleContact, setSingleContact] = useState("");
  const [singleChannel, setSingleChannel] = useState<"SMS" | "WHATSAPP" | "EMAIL">("SMS");
  const [dispatchLoading, setDispatchLoading] = useState(false);
  const [singleResult, setSingleResult] = useState<{
    success: boolean;
    smartShieldUrl: string;
    shortCode: string;
  } | null>(null);

  // CSV Ingestion state
  const [csvRows, setCsvRows] = useState<ContactRow[]>([]);
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [csvLoading, setCsvLoading] = useState(false);
  const [csvSuccessMessage, setCsvSuccessMessage] = useState<string | null>(null);

  // Webhook copy states
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const webhookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/v1/webhooks/ingest/${workspaceId}`
      : `http://localhost:3000/api/v1/webhooks/ingest/${workspaceId}`;

  // Sample CSV generator
  function handleDownloadSampleCsv() {
    const csvContent =
      "customerName,customerContact,channel\nDr. Marcus Vance,+14155518840,SMS\nElena Rostova,+14153329011,SMS\nDavid K. Reynolds,dreynolds@alumni.stanford.edu,EMAIL\nSophia Martinez,+14158821204,WHATSAPP";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "frreviews_sample_contacts.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Handle client-side CSV parsing
  function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split("\n").filter((l) => l.trim().length > 0);
      if (lines.length <= 1) return;

      const rows: ContactRow[] = [];
      // Skip header line
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(",").map((p) => p.trim());
        if (parts.length >= 2 && parts[0] && parts[1]) {
          const ch = (parts[2]?.toUpperCase() || "SMS") as "SMS" | "WHATSAPP" | "EMAIL";
          rows.push({
            customerName: parts[0],
            customerContact: parts[1],
            channel: ["SMS", "WHATSAPP", "EMAIL"].includes(ch) ? ch : "SMS",
          });
        }
      }
      setCsvRows(rows);
    };
    reader.readAsText(file);
  }

  async function handleBatchDispatch() {
    if (csvRows.length === 0) return;
    setCsvLoading(true);
    setCsvSuccessMessage(null);
    try {
      const res = await fetch("/api/v1/request/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          contacts: csvRows,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCsvSuccessMessage(
          `Successfully queued ${data.totalQueued} verified review dispatches with Smart Shield tracking!`
        );
        setCsvRows([]);
        setCsvFileName(null);
      }
    } catch {
      // Error
    } finally {
      setCsvLoading(false);
    }
  }

  async function handleSingleDispatch(e: React.FormEvent) {
    e.preventDefault();
    if (!singleName || !singleContact) return;

    setDispatchLoading(true);
    setSingleResult(null);
    try {
      const res = await fetch("/api/v1/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          customerName: singleName,
          customerContact: singleContact,
          channel: singleChannel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSingleResult({
          success: true,
          smartShieldUrl: data.smartShieldUrl,
          shortCode: data.shortCode,
        });
        setSingleName("");
        setSingleContact("");
      }
    } finally {
      setDispatchLoading(false);
    }
  }

  function copyToClipboard(text: string, type: string) {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  }

  // Pre-configured active campaigns list
  const activeCampaigns = [
    {
      id: "cmp-post-visit-sms",
      name: "Post-Appointment SMS Follow-up",
      channel: "SMS",
      status: "ACTIVE",
      sent: 842,
      clicked: 694,
      converted: 588,
      conversionRate: "69.8%",
      template: "Hi {{customer_name}}, thank you for visiting Apex Dental! Share your feedback: {{review_link}}",
    },
    {
      id: "cmp-vip-drip",
      name: "VIP Patient Whitening Drip",
      channel: "WHATSAPP",
      status: "ACTIVE",
      sent: 320,
      clicked: 278,
      converted: 242,
      conversionRate: "75.6%",
      template: "Hello {{customer_name}}, Dr. Chen and the team hope your smile is shining bright! Quick 1-click review: {{review_link}}",
    },
    {
      id: "cmp-pos-auto",
      name: "Square POS Checkout Automated Webhook",
      channel: "SMS",
      status: "ACTIVE",
      sent: 258,
      clicked: 208,
      converted: 141,
      conversionRate: "54.6%",
      template: "Thanks for stopping by {{business_name}}, {{customer_name}}! Tell us how we did: {{review_link}}",
    },
  ];

  const curlExample = `curl -X POST "${webhookUrl}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "customer_name": "Elena Rostova",
    "customer_phone": "+14153329011",
    "event": "sale.completed",
    "amount": 450.00
  }'`;

  const stripeExample = `{
  "id": "evt_1N...",
  "type": "checkout.session.completed",
  "data": {
    "object": {
      "customer_details": {
        "name": "Elena Rostova",
        "phone": "+14153329011",
        "email": "elena.rostova@gmail.com"
      },
      "amount_total": 45000,
      "currency": "usd"
    }
  }
}`;

  const shopifyExample = `{
  "id": 8209829119461,
  "email": "chloe.tremblay@icloud.com",
  "customer": {
    "first_name": "Chloe",
    "last_name": "Tremblay",
    "phone": "+14154412099"
  },
  "total_price": "185.00"
}`;

  return (
    <div className="space-y-8 w-full max-w-[1536px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-100 tracking-tight">
              Campaign & Review Dispatch Engine
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-950 border border-sky-800 text-sky-400">
              TRIPLE DISPATCH CHANNELS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dispatch review requests via single invite, bulk CSV drip queues, or real-time POS webhooks.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center p-1 rounded-lg bg-slate-900 border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab("instant")}
            className={cn(
              "px-3 py-1.5 rounded-md font-medium transition-colors flex items-center gap-1.5",
              activeTab === "instant"
                ? "bg-slate-800 text-sky-400 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Instant Dispatch</span>
          </button>
          <button
            onClick={() => setActiveTab("csv")}
            className={cn(
              "px-3 py-1.5 rounded-md font-medium transition-colors flex items-center gap-1.5",
              activeTab === "csv"
                ? "bg-slate-800 text-sky-400 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk CSV Ingestion</span>
          </button>
          <button
            onClick={() => setActiveTab("webhook")}
            className={cn(
              "px-3 py-1.5 rounded-md font-medium transition-colors flex items-center gap-1.5",
              activeTab === "webhook"
                ? "bg-slate-800 text-sky-400 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            <Webhook className="w-3.5 h-3.5" />
            <span>POS Webhook API</span>
          </button>
        </div>
      </div>

      {/* TAB 1: INSTANT DISPATCH */}
      {activeTab === "instant" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 noir-card rounded-lg p-6 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Send className="w-4 h-4 text-sky-400" />
                <span>Single Patient / Customer Invitation</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Generate an immediate Smart Shield invite link and send via SMS or WhatsApp.
              </p>
            </div>

            <form onSubmit={handleSingleDispatch} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Elena Rostova"
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  className="w-full bg-[#07090E] border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Recipient Contact (Phone or Email)
                </label>
                <input
                  type="text"
                  required
                  placeholder="+1 (415) 332-9011 or elena@example.com"
                  value={singleContact}
                  onChange={(e) => setSingleContact(e.target.value)}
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
                      onClick={() => setSingleChannel(ch)}
                      className={cn(
                        "py-2 rounded text-xs font-mono font-medium border transition-colors",
                        singleChannel === ch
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
                disabled={dispatchLoading}
                className="w-full py-2.5 px-4 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{dispatchLoading ? "Transmitting..." : "Send Personalized Review Invite"}</span>
              </button>
            </form>

            {singleResult && (
              <div className="mt-4 p-4 rounded bg-emerald-950/40 border border-emerald-800/60 space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Review Invitation Dispatched</span>
                </div>
                <div className="text-[11px] font-mono text-slate-300 break-all">
                  Generated Smart Shield URL:{" "}
                  <a
                    href={singleResult.smartShieldUrl}
                    target="_blank"
                    className="text-sky-400 underline"
                  >
                    {singleResult.smartShieldUrl}
                  </a>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => copyToClipboard(singleResult.smartShieldUrl, "single")}
                    className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-300 hover:text-slate-100 flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedType === "single" ? "Copied" : "Copy Link"}</span>
                  </button>
                  <a
                    href={singleResult.smartShieldUrl}
                    target="_blank"
                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-[10px] font-mono text-slate-950 font-bold flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Test Gateway</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Right: Message Template Preview */}
          <div className="lg:col-span-6 noir-card rounded-lg p-6 space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-zinc-400" />
                <span>SMS / WhatsApp Dynamic Preview</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Variables are auto-injected: `&#123;&#123;customer_name&#125;&#125;`, `&#123;&#123;business_name&#125;&#125;`, `&#123;&#123;review_link&#125;&#125;`.
              </p>

              {/* Mock Phone Frame */}
              <div className="mt-5 max-w-sm mx-auto p-4 rounded-2xl bg-black border border-slate-800 shadow-2xl">
                <div className="text-[10px] font-mono text-center text-slate-500 mb-3">
                  Today 10:15 AM • SMS
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-1">
                  <p>
                    Hi <span className="text-sky-300 font-semibold">{singleName || "Elena"}</span>, thank you for choosing <span className="text-slate-100 font-semibold">Apex Dental Studio</span> today!
                  </p>
                  <p>
                    How was your appointment with Dr. Chen? Share your 15-second feedback here:
                  </p>
                  <div className="text-sky-400 font-mono text-[11px] underline pt-1">
                    {singleResult?.smartShieldUrl || "https://frreviews.app/r/elena9011"}
                  </div>
                </div>
                <div className="mt-2 text-[9px] font-mono text-right text-slate-500">
                  Delivered • Carrier verified
                </div>
              </div>
            </div>

            <div className="p-3 rounded bg-slate-900/50 border border-slate-800/80 text-[11px] font-mono text-slate-400">
              Rate Limit Protection: 1 invite per patient every 90 days to prevent fatigue.
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BULK CSV INGESTION */}
      {activeTab === "csv" && (
        <div className="space-y-6">
          <div className="noir-card rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span>Bulk Patient Ingestion (CSV File)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Export from Dentrix, Kareo, AthenaHealth, or your CRM and batch-queue review invites.
                </p>
              </div>

              <button
                onClick={handleDownloadSampleCsv}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-sky-400" />
                <span>Download Sample CSV</span>
              </button>
            </div>

            {/* Drag & Drop Zone */}
            <div className="border-2 border-dashed border-slate-800 hover:border-sky-500/50 rounded-xl p-8 text-center transition-colors bg-[#07090E]/60">
              <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-200">
                {csvFileName ? `Loaded: ${csvFileName}` : "Upload your customer CSV file"}
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                File must include columns: <code>customerName, customerContact, channel</code>
              </p>

              <label className="mt-4 inline-block px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer transition-colors">
                <span>Select CSV from Computer</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleCsvUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Client-Side Preview Table */}
            {csvRows.length > 0 && (
              <div className="space-y-3 pt-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">
                    Preview: {csvRows.length} contacts parsed successfully
                  </span>
                  <button
                    onClick={handleBatchDispatch}
                    disabled={csvLoading}
                    className="px-4 py-2 rounded bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center gap-2 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{csvLoading ? "Queuing..." : `Queue ${csvRows.length} Dispatches`}</span>
                  </button>
                </div>

                <div className="rounded-lg border border-slate-800 overflow-hidden max-h-60 overflow-y-auto font-mono text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase">
                      <tr>
                        <th className="p-2.5">#</th>
                        <th className="p-2.5">Customer Name</th>
                        <th className="p-2.5">Contact</th>
                        <th className="p-2.5">Channel</th>
                        <th className="p-2.5">Validation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-[#07090E]">
                      {csvRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40">
                          <td className="p-2.5 text-slate-500">{idx + 1}</td>
                          <td className="p-2.5 text-slate-200 font-semibold">{row.customerName}</td>
                          <td className="p-2.5 text-slate-300">{row.customerContact}</td>
                          <td className="p-2.5">
                            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px]">
                              {row.channel}
                            </span>
                          </td>
                          <td className="p-2.5 text-emerald-400 text-[10px]">✓ VALID</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {csvSuccessMessage && (
              <div className="p-4 rounded bg-emerald-950/60 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2 font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{csvSuccessMessage}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: UNIVERSAL POS WEBHOOK GENERATOR */}
      {activeTab === "webhook" && (
        <div className="noir-card rounded-lg p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Webhook className="w-5 h-5 text-sky-400" />
                <span>Universal Point-of-Sale Webhook Generator</span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                NO HUMAN INTERVENTION
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Provide this unique webhook endpoint to Stripe, Shopify, Square, or your internal billing API. When a checkout completes, review invites are queued automatically.
            </p>
          </div>

          {/* Webhook Endpoint Box */}
          <div className="p-4 rounded-lg bg-[#07090E] border border-slate-800 space-y-2">
            <div className="text-[11px] font-mono text-slate-400 uppercase flex items-center justify-between">
              <span>Your Workspace Ingest Endpoint (POST)</span>
              <span className="text-emerald-400 font-bold">READY TO RECEIVE</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={webhookUrl}
                className="flex-1 bg-slate-900/80 border border-slate-700 rounded px-3 py-2 text-xs font-mono text-sky-300 focus:outline-none"
              />
              <button
                onClick={() => copyToClipboard(webhookUrl, "endpoint")}
                className="px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedType === "endpoint" ? "Copied" : "Copy URL"}</span>
              </button>
            </div>
          </div>

          {/* Copy-Pasteable Integration Examples */}
          <div className="space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
              Copy-Pasteable Integration Payloads
            </h4>

            {/* Example 1: cURL */}
            <div className="rounded-lg bg-[#07090E] border border-slate-800 overflow-hidden font-mono text-xs">
              <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <span className="text-slate-300 text-[11px]">1. Custom API / cURL Dispatch</span>
                <button
                  onClick={() => copyToClipboard(curlExample, "curl")}
                  className="text-[10px] text-sky-400 hover:text-sky-300 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedType === "curl" ? "Copied" : "Copy cURL"}</span>
                </button>
              </div>
              <pre className="p-3 text-[11px] text-slate-300 overflow-x-auto">
                {curlExample}
              </pre>
            </div>

            {/* Example 2: Stripe */}
            <div className="rounded-lg bg-[#07090E] border border-slate-800 overflow-hidden font-mono text-xs">
              <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <span className="text-slate-300 text-[11px]">2. Stripe Checkout Session (`checkout.session.completed`)</span>
                <button
                  onClick={() => copyToClipboard(stripeExample, "stripe")}
                  className="text-[10px] text-sky-400 hover:text-sky-300 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedType === "stripe" ? "Copied" : "Copy JSON"}</span>
                </button>
              </div>
              <pre className="p-3 text-[11px] text-slate-400 overflow-x-auto">
                {stripeExample}
              </pre>
            </div>

            {/* Example 3: Shopify */}
            <div className="rounded-lg bg-[#07090E] border border-slate-800 overflow-hidden font-mono text-xs">
              <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <span className="text-slate-300 text-[11px]">3. Shopify Order Paid (`orders/paid`)</span>
                <button
                  onClick={() => copyToClipboard(shopifyExample, "shopify")}
                  className="text-[10px] text-sky-400 hover:text-sky-300 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedType === "shopify" ? "Copied" : "Copy JSON"}</span>
                </button>
              </div>
              <pre className="p-3 text-[11px] text-slate-400 overflow-x-auto">
                {shopifyExample}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE CAMPAIGNS PERFORMANCE TABLE */}
      <div className="noir-card rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Active Reputation Campaigns
            </h3>
            <p className="text-xs text-slate-400">
              Ongoing drip queues and automated webhook trigger rules
            </p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
            3 CHANNELS LIVE
          </span>
        </div>

        <div className="divide-y divide-slate-800">
          {activeCampaigns.map((camp) => (
            <div
              key={camp.id}
              className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-mono"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200 text-sm font-sans">
                    {camp.name}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                    {camp.channel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans italic max-w-xl">
                  &quot;{camp.template}&quot;
                </p>
              </div>

              <div className="flex items-center gap-6 text-right">
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Sent</div>
                  <div className="text-slate-200 font-bold">{camp.sent}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Engaged</div>
                  <div className="text-slate-300 font-bold">{camp.clicked}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Published</div>
                  <div className="text-emerald-400 font-bold">{camp.converted}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Yield Rate</div>
                  <div className="text-sky-400 font-bold">{camp.conversionRate}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
