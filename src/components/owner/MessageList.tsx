"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { replyLink } from "@/lib/contact-link";
import type { OwnerMessage } from "@/lib/owner";

const VISIT: Record<number, { label: string; look: string }> = {
  1: { label: "It went badly", look: "bg-[#ffe1dc] text-[#8f1010]" },
  2: { label: "It could be better", look: "bg-[#fff0c2] text-ink" },
};
const FINE = { label: "It went fine", look: "bg-sky text-ink" };

const time = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Karachi",
});

const button =
  "flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-4 font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60";

interface MessageListProps {
  ownerKey: string;
  shopName: string;
  messages: OwnerMessage[];
}

export function MessageList({ ownerKey, shopName, messages }: MessageListProps) {
  const router = useRouter();
  const [showDone, setShowDone] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [failedId, setFailedId] = useState("");
  const [refreshing, startRefresh] = useTransition();

  // Owners leave this open, so look for new messages when they come back to it.
  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, [router]);

  const newCount = messages.filter((m) => !m.done).length;
  const shown = messages.filter((m) => m.done === showDone);

  async function setDone(message: OwnerMessage) {
    setSavingId(message.id);
    setFailedId("");
    try {
      const res = await fetch("/api/owner/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: ownerKey, id: message.id, done: !message.done }),
      });
      if (!res.ok) throw new Error();
      startRefresh(() => router.refresh());
    } catch {
      setFailedId(message.id);
    }
    setSavingId("");
  }

  return (
    <>
      <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">{shopName}</h1>
      <p className="mb-5 text-ink-soft">Private messages from your customers</p>

      <div className="mb-3 grid grid-cols-2 rounded-xl bg-mist p-1">
        {[false, true].map((done) => (
          <button
            key={String(done)}
            type="button"
            aria-pressed={showDone === done}
            onClick={() => setShowDone(done)}
            className="min-h-11 cursor-pointer rounded-[9px] font-bold focus-visible:outline-3 focus-visible:outline-ink aria-pressed:bg-brand aria-pressed:text-white"
          >
            {done ? "Done" : `${newCount} new`}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={refreshing}
        onClick={() => startRefresh(() => router.refresh())}
        className="mb-3 min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
      >
        {refreshing ? "Checking…" : "Check for new messages"}
      </button>

      {shown.length === 0 ? (
        <p className="rounded-[22px] bg-mist p-6 text-lg">
          {showDone
            ? "Messages you mark as done will be kept here."
            : "No new messages. When a customer taps “Message the owner”, it appears here."}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {shown.map((m) => {
            const visit = VISIT[m.rating] ?? FINE;
            const reply = replyLink(
              m.customerContact,
              `Hi ${m.customerName}, this is ${shopName}. Thank you for your message about your visit.`
            );
            return (
              <li key={m.id} className="rounded-[22px] border-2 border-line p-5">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <h2 className="min-w-0 text-xl font-bold leading-snug wrap-anywhere">{m.customerName}</h2>
                  <span className={`rounded-lg px-2.5 py-0.5 text-[15px] font-bold ${visit.look}`}>
                    {visit.label}
                  </span>
                </div>
                <p className="text-[15px] text-ink-soft">{time.format(new Date(m.createdAt))}</p>
                <p dir="auto" className="my-4 whitespace-pre-wrap text-lg wrap-anywhere">
                  {m.message}
                </p>
                <p className="mb-4 text-ink-soft wrap-anywhere">{m.customerContact}</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {reply && (
                    <a
                      href={reply.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${button} bg-[#0d6b3f] text-white hover:bg-[#0a5632]`}
                    >
                      {reply.label}
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={savingId === m.id || refreshing}
                    onClick={() => setDone(m)}
                    className={`${button} border-2 border-ink hover:bg-mist`}
                  >
                    {m.done ? "Move back to new" : "Mark as done"}
                  </button>
                </div>
                {failedId === m.id && (
                  <p role="alert" className="mt-3 font-semibold text-[#8f1010]">
                    That wasn’t saved. Please try again.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 text-[15px] text-ink-soft">
        Keep this link private. Anyone who has it can read these messages.
      </p>
    </>
  );
}
