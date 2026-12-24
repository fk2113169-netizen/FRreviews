"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import type { DraftInput } from "@/lib/reply-drafter";
import { REPLY_LANGUAGES, type ReplyLanguage } from "@/lib/reply-languages";
import { whatsAppNumber, whatsAppUrl } from "@/lib/whatsapp-order";
import { ShopForm } from "./ShopForm";
import { useShops } from "./shops";
import { errorText, field, primary, secondary } from "./styles";

function approvalMessage(shop: string, reviewer: string, rating: number, review: string, reply: string) {
  return [
    `New Google review for ${shop}`,
    `${rating} out of 5 stars${reviewer ? ` from ${reviewer}` : ""}`,
    review ? `“${review}”` : "(No text, stars only)",
    "",
    "Our suggested reply:",
    reply,
    "",
    "Reply YES to post it, or tell us what to change.",
  ].join("\n");
}

export function ReplyDesk() {
  const router = useRouter();
  const shops = useShops();
  const [shopId, setShopId] = useState("");
  const [editing, setEditing] = useState<"new" | "current" | null>(null);

  const [reviewer, setReviewer] = useState("");
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [language, setLanguage] = useState<ReplyLanguage>("match");
  const [reply, setReply] = useState("");
  const [change, setChange] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const shop = shops.find((s) => s.id === shopId) ?? shops[0];

  /** A draft belongs to one shop and one review, so changing either clears it. */
  function clearDraft() {
    setReply("");
    setChange("");
    setError("");
    setCopied(false);
  }

  function nextReview() {
    clearDraft();
    setReviewer("");
    setReview("");
    setRating(5);
  }

  async function draft(previousReply: string) {
    if (!shop) return;
    setBusy(true);
    setError("");
    setCopied(false);
    const body: DraftInput = {
      shopName: shop.name,
      shopNotes: shop.notes,
      reviewer,
      rating,
      review,
      language,
      previousReply,
      change: previousReply ? change : "",
    };
    try {
      const res = await fetch("/api/replies/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setReply(data.reply);
        setChange("");
      } else {
        setError(res.status === 429 ? "Too many drafts at once. Wait a minute." : data.error || "Something went wrong. Try again.");
      }
    } catch {
      setError("Couldn’t reach the site. Check your connection.");
    }
    setBusy(false);
  }

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
    } catch {
      setError("Couldn’t copy. Select the reply and copy it yourself.");
    }
  }

  async function signOut() {
    await fetch("/api/replies/login", { method: "DELETE" }).catch(() => {});
    router.refresh();
  }

  const showForm = editing !== null || !shop;

  return (
    <main className="mx-auto w-full max-w-[1240px] px-6 pb-16 pt-6 text-[17px]">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Logo />
        <button type="button" onClick={signOut} className="min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4">
          Sign out
        </button>
      </header>
      <h1 className="mb-8 text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">Review replies</h1>

      {showForm ? (
        <div className="max-w-[620px]">
          <ShopForm
            key={editing === "current" ? shop?.id : "new"}
            shop={editing === "current" ? shop : undefined}
            shops={shops}
            onDone={(id) => {
              if (id !== shop?.id || editing === "current") clearDraft();
              setShopId(id ?? "");
              setEditing(null);
            }}
          />
        </div>
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              draft("");
            }}
            className="flex flex-col gap-4.5"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="desk-shop" className="font-bold">Shop</label>
              <select id="desk-shop" value={shop.id} disabled={busy} onChange={(e) => { setShopId(e.target.value); clearDraft(); }} className={field}>
                {shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <div className="flex gap-6">
                <button type="button" disabled={busy} onClick={() => setEditing("current")} className="min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4">Edit shop</button>
                <button type="button" disabled={busy} onClick={() => setEditing("new")} className="min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4">Add a shop</button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="desk-rating" className="font-bold">Stars</label>
                <select id="desk-rating" value={rating} disabled={busy} onChange={(e) => { setRating(Number(e.target.value)); clearDraft(); }} className={field}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n === 1 ? "1 star" : `${n} stars`}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="desk-reviewer" className="font-bold">Reviewer’s name</label>
                <input id="desk-reviewer" maxLength={100} value={reviewer} disabled={busy} onChange={(e) => { setReviewer(e.target.value); clearDraft(); }} className={field} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="desk-review" className="font-bold">Review</label>
              <textarea id="desk-review" dir="auto" rows={6} maxLength={5000} value={review} disabled={busy} onChange={(e) => { setReview(e.target.value); clearDraft(); }} aria-describedby="desk-review-help" className={`${field} py-3`} />
              <p id="desk-review-help" className="text-[15px] text-ink-soft">Paste it from Google. Leave empty if they only gave stars.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="desk-language" className="font-bold">Reply in</label>
              <select id="desk-language" value={language} disabled={busy} onChange={(e) => setLanguage(e.target.value as ReplyLanguage)} className={field}>
                {Object.entries(REPLY_LANGUAGES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>
            <button type="submit" disabled={busy} className={primary}>
              {busy ? "Writing…" : reply ? "Write a new reply" : "Write a reply"}
            </button>
            {error && <p role="alert" className={errorText}>{error}</p>}
          </form>

          <section aria-label="Suggested reply" className="flex flex-col gap-4.5 rounded-[22px] bg-sky p-6">
            <h2 className="text-2xl font-bold">Suggested reply</h2>
            {reply ? (
              <>
                <label htmlFor="desk-reply" className="sr-only">Suggested reply, editable</label>
                <textarea id="desk-reply" dir="auto" rows={8} maxLength={4000} value={reply} disabled={busy} onChange={(e) => { setReply(e.target.value); setCopied(false); }} className={`${field} py-3`} />
                <p className="text-[15px]">Check it before you send it. You can edit it here.</p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={whatsAppUrl(approvalMessage(shop.name, reviewer.trim(), rating, review.trim(), reply.trim()), whatsAppNumber(shop.phone))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-[#0d6b3f] px-6 py-3.5 font-bold text-white hover:bg-[#0a5632] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
                  >
                    Ask the owner on WhatsApp
                  </a>
                  <button type="button" onClick={copyReply} className={secondary}>{copied ? "Copied" : "Copy reply"}</button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    draft(reply);
                  }}
                  className="flex flex-col gap-1.5 border-t border-line pt-4.5"
                >
                  <label htmlFor="desk-change" className="font-bold">What should change?</label>
                  <div className="flex flex-wrap gap-3">
                    <input id="desk-change" dir="auto" maxLength={500} value={change} disabled={busy} onChange={(e) => setChange(e.target.value)} className={`${field} flex-1 basis-60`} />
                    <button type="submit" disabled={busy || !change.trim()} className={secondary}>Change it</button>
                  </div>
                </form>
                <button type="button" onClick={nextReview} disabled={busy} className="min-h-11 cursor-pointer self-start font-bold text-brand underline underline-offset-4">
                  Start the next review
                </button>
              </>
            ) : (
              <p>Paste a review and the reply will appear here. Nothing is posted to Google from this page.</p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
