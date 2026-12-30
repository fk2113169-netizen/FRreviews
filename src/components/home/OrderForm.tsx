"use client";

import { useRef, useState } from "react";
import { describeOrder, KIT_IDS, KITS, MAX_QUANTITY, orderTotal, rupees, type Kit } from "@/lib/orders";

const field =
  "min-h-13 w-full rounded-xl border-2 border-ink bg-white px-3.5 text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

const EMPTY = { name: "", phone: "", business: "", email: "", city: "", address: "", mapsLink: "" };
type Details = typeof EMPTY;

interface FieldProps {
  id: keyof Details;
  label: string;
  maxLength: number;
  type?: string;
  autoComplete?: string;
  value: string;
  error?: string;
  onChange: (id: keyof Details, value: string) => void;
}

function Field({ id, label, error, onChange, ...input }: FieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={`order-${id}`} className="font-bold">
        {label}
      </label>
      <input
        {...input}
        id={`order-${id}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `order-${id}-error` : undefined}
        onChange={(e) => onChange(id, e.target.value)}
        className={field}
      />
      {error && (
        <p id={`order-${id}-error`} className="font-semibold text-[#8f1010]">
          {error}
        </p>
      )}
    </div>
  );
}

export function OrderForm({ kit, onKit }: { kit: Kit; onKit: (kit: Kit) => void }) {
  const [quantity, setQuantity] = useState(1);
  const [details, setDetails] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ code: string; phone: string; email: string } | null>(null);
  const trap = useRef<HTMLInputElement>(null);
  // Kept until an order is accepted, so trying again can't order twice.
  const requestId = useRef<string | null>(null);

  const { monthly } = KITS[kit];
  const total = orderTotal(kit, quantity);
  const props = (id: keyof Details) => ({
    id,
    value: details[id],
    error: errors[id],
    onChange: (key: keyof Details, value: string) => {
      setDetails((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
      setProblem("");
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setProblem("");
    requestId.current ??= crypto.randomUUID();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, kit, quantity, requestId: requestId.current, website: trap.current?.value ?? "" }),
      });
      const answer = await res.json();
      if (res.ok) {
        setDone({ code: answer.code, phone: details.phone.trim(), email: details.email.trim() });
        setDetails(EMPTY);
        setQuantity(1);
        requestId.current = null;
      } else {
        const fields: Record<string, string> = answer.fields ?? {};
        setErrors(fields);
        setProblem(answer.error ?? "Your order wasn’t sent. Please try again.");
        const first = (Object.keys(EMPTY) as (keyof Details)[]).find((id) => fields[id]);
        if (first) document.getElementById(`order-${first}`)?.focus();
      }
    } catch {
      setProblem("Your order wasn’t sent. Check your internet and try again.");
    }
    setBusy(false);
  }

  if (done) {
    return (
      <div role="status" className="mx-auto max-w-[640px] rounded-[22px] bg-white p-7 md:p-9">
        <h2 className="text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.02em]">
          We’ve got your order
        </h2>
        <p className="mt-5 text-lg">
          Your order number is <strong className="whitespace-nowrap">{done.code}</strong>. Keep it in case you need to ask about your order.
        </p>
        <p className="mt-3 text-lg">
          Our team will contact you on WhatsApp at{" "}
          <strong className="whitespace-nowrap">{done.phone}</strong>
          {done.email && (
            <>
              {" "}or by email at <strong className="wrap-anywhere">{done.email}</strong>
            </>
          )}{" "}
          to confirm your order, payment and delivery. You don’t need to pay anything until then.
        </p>
        <button
          type="button"
          onClick={() => setDone(null)}
          className="mt-6 min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
        >
          Order something else
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid items-start gap-x-12 gap-y-8 md:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-4.5">
        <h2 className="text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.02em]">Order your kit</h2>
        <div className={`grid gap-4 ${monthly ? "" : "grid-cols-[1fr_6.5rem]"}`}>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="order-kit" className="font-bold">Kit</label>
            <select id="order-kit" value={kit} onChange={(e) => onKit(e.target.value as Kit)} className={field}>
              {KIT_IDS.map((id) => (
                <option key={id} value={id}>
                  {KITS[id].name}
                </option>
              ))}
            </select>
          </div>
          {!monthly && (
            <div className="flex min-w-0 flex-col gap-1.5">
              <label htmlFor="order-quantity" className="font-bold">How many</label>
              <select id="order-quantity" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className={field}>
                {Array.from({ length: MAX_QUANTITY }, (_, i) => (
                  <option key={i} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field {...props("name")} label="Your name" autoComplete="name" maxLength={60} />
          <Field {...props("phone")} label="WhatsApp number" type="tel" autoComplete="tel" maxLength={25} />
          <Field {...props("business")} label="Business name" autoComplete="organization" maxLength={80} />
          <Field {...props("email")} label="Email (optional)" type="email" autoComplete="email" maxLength={100} />
        </div>
        <Field {...props("city")} label="City" autoComplete="address-level2" maxLength={60} />
        <Field {...props("address")} label="Delivery address" autoComplete="street-address" maxLength={250} />
        {monthly && <Field {...props("mapsLink")} label="Google Maps link" maxLength={300} />}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="order-website">Leave this empty</label>
          <input id="order-website" ref={trap} tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="flex flex-col gap-4.5 rounded-[22px] bg-white p-6 md:mt-[4.5rem]">
        <p className="text-xl font-bold">Your order</p>
        <p className="text-lg">
          {describeOrder(kit, quantity)}
        </p>
        <p aria-live="polite" className="text-[38px] font-extrabold leading-[1.1] tracking-[-0.02em]">
          {rupees(total)}
          {monthly && " a month"}
        </p>
        {problem && <p role="alert" className="font-semibold text-[#8f1010]">{problem}</p>}
        <button
          type="submit"
          disabled={busy}
          className="min-h-14 cursor-pointer rounded-xl bg-brand px-5 text-lg font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60"
        >
          {busy ? "Sending…" : "Place order"}
        </button>
        <p className="text-[15px] text-ink-soft">
          You don’t pay now. Our team will contact you on WhatsApp or email to confirm payment and delivery. Kits ship the next business day after that.
        </p>
      </div>
    </form>
  );
}
