"use client";

import { useState } from "react";
import { privateFeedbackSchema } from "@/lib/validations/schemas";
import { sanitizeText } from "@/lib/security/sanitizer";

interface ReviewChoiceProps {
  businessName: string;
  customerName: string;
  customerContact: string;
  shortCode: string;
  googleReviewUrl: string;
}

// The private_feedback table stores ratings 1 to 3 only.
const VISIT = [
  { value: 3, label: "It went fine" },
  { value: 2, label: "It could be better" },
  { value: 1, label: "It went badly" },
];

const choice =
  "block w-full cursor-pointer rounded-xl bg-brand px-5 py-4 text-center text-lg font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-70";
const field =
  "min-h-13 w-full rounded-xl border-2 border-ink bg-white px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

/**
 * Both choices are offered to everyone, before any rating is asked for.
 * Google bans steering unhappy customers away from public reviews.
 */
export function ReviewChoice({
  businessName,
  customerName,
  customerContact,
  shortCode,
  googleReviewUrl,
}: ReviewChoiceProps) {
  const [stage, setStage] = useState<"choose" | "write" | "sent">("choose");
  const [name, setName] = useState(customerName);
  const [contact, setContact] = useState(customerContact);
  const [visit, setVisit] = useState(3);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  function recordGoogle() {
    // keepalive lets this finish while the browser moves on to Google
    fetch("/api/r/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shortCode }),
      keepalive: true,
    }).catch(() => {});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = privateFeedbackSchema.safeParse({
      shortCode,
      customerName: sanitizeText(name),
      customerContact: sanitizeText(contact),
      rating: visit,
      category: "Private message",
      message: sanitizeText(message),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/feedback/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) throw new Error();
      setStage("sent");
    } catch {
      setError("Your message wasn’t sent. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  const googleLink = (
    <a href={googleReviewUrl} onClick={recordGoogle} className={choice}>
      Review us on Google
    </a>
  );

  if (stage === "sent") {
    return (
      <div role="status">
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">
          Thanks, your message was sent
        </h1>
        <p className="mb-8 mt-4 text-lg text-ink-soft">
          Only {businessName} can see it. You can still leave a public review too.
        </p>
        {googleLink}
      </div>
    );
  }

  if (stage === "write") {
    return (
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4.5">
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">
          Message {businessName}
        </h1>
        <p className="text-ink-soft">This is private. It won’t appear on Google.</p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tap-visit" className="font-bold">How was your visit?</label>
          <select id="tap-visit" value={visit} onChange={(e) => setVisit(Number(e.target.value))} className={field}>
            {VISIT.map((v) => (
              <option key={v.value} value={v.value}>{v.label}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tap-message" className="font-bold">Your message</label>
          <textarea id="tap-message" rows={4} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} py-3`} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tap-name" className="font-bold">Your name</label>
          <input id="tap-name" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={field} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tap-contact" className="font-bold">Phone or WhatsApp, so they can reply</label>
          <input id="tap-contact" autoComplete="tel" maxLength={100} value={contact} onChange={(e) => setContact(e.target.value)} className={field} />
        </div>
        {error && <p role="alert" className="font-semibold text-[#8f1010]">{error}</p>}
        <button type="submit" disabled={sending} className={choice}>
          {sending ? "Sending…" : "Send message"}
        </button>
        <a href={googleReviewUrl} onClick={recordGoogle} className="py-3 text-center font-bold text-brand underline underline-offset-4">
          Review us on Google instead
        </a>
      </form>
    );
  }

  return (
    <div>
      <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em]">
        How was your visit to {businessName}?
      </h1>
      <p className="mb-8 mt-4 text-lg text-ink-soft">
        Good or bad, your honest view helps. Pick whichever suits you.
      </p>
      <div className="flex flex-col gap-3.5">
        {googleLink}
        <button type="button" onClick={() => setStage("write")} className={choice}>
          Message the owner
        </button>
      </div>
    </div>
  );
}
