"use client";

import { useState, type ReactNode } from "react";
import {
  checkOrder,
  orderMessage,
  whatsAppUrl,
  type Billing,
  type Kit,
  type OrderDetails,
  type OrderErrors,
} from "@/lib/whatsapp-order";
import { CardsPicture, StandsPicture } from "./KitPictures";

// Set to true once AI replies and tap counts really work.
const PLAN_AVAILABLE: boolean = false;

const heading = "text-[clamp(32px,4vw,48px)] font-extrabold leading-[1.05] tracking-[-0.02em]";
const card = "flex flex-col gap-3.5 rounded-[22px] p-7";
const price = "text-[38px] font-extrabold leading-[1.1] tracking-[-0.02em]";
const cardLink =
  "mt-auto rounded-xl p-3.5 text-center font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink";
const field =
  "min-h-13 w-full rounded-xl border-2 border-ink bg-white px-3.5 text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

const PLAN_INCLUDES = [
  "Private messages from customers",
  "AI replies to your reviews",
  "Tap counts for every location",
  "Priority support",
];

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  maxLength: number;
  error?: string;
  autoComplete?: string;
  onChange: (value: string) => void;
}

function TextField({ id, label, value, maxLength, error, autoComplete, onChange }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={field}
      />
      {error && (
        <p id={`${id}-error`} className="font-semibold text-[#8f1010]">
          {error}
        </p>
      )}
    </div>
  );
}

/** Prices and the order form share the chosen kit; children sit between them. */
export function KitsAndOrder({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState<OrderDetails>({
    kit: "stands",
    billing: "monthly",
    business: "",
    city: "",
    mapsLink: "",
  });
  const [tried, setTried] = useState(false);

  const update = (change: Partial<OrderDetails>) => setOrder((prev) => ({ ...prev, ...change }));
  const yearly = order.billing === "yearly";
  const problems = checkOrder(order);
  const errors: OrderErrors = tried ? problems : {};
  const message = orderMessage(order);

  function handleOpen(e: React.MouseEvent) {
    const first = (["business", "city", "mapsLink"] as const).find((key) => problems[key]);
    if (!first) return;
    e.preventDefault();
    setTried(true);
    document.getElementById(`order-${first}`)?.focus();
  }

  return (
    <>
      <section id="kits" className="mx-auto max-w-[1240px] px-6 py-16 md:py-22">
        <h2 className={heading}>{PLAN_AVAILABLE ? "Buy it once, or let us run it" : "Buy it once, with no monthly fee"}</h2>
        <div className={`mt-10 grid gap-6 ${PLAN_AVAILABLE ? "lg:grid-cols-3" : "md:grid-cols-2"}`}>
          <article className={`${card} bg-mist`}>
            <CardsPicture />
            <h3 className="text-[26px] font-bold leading-tight">Two pocket cards</h3>
            <p className="text-ink-soft">
              For a single desk, or for anyone who works at the customer’s place.
            </p>
            <p className={price}>Rs. 2,999</p>
            <p>Paid once.</p>
            <a
              href="#order"
              onClick={() => update({ kit: "cards" })}
              className={`${cardLink} bg-ink text-white hover:bg-brand-deep`}
            >
              Order the cards
            </a>
          </article>

          <article className={`${card} bg-sun`}>
            <StandsPicture />
            <h3 className="text-[26px] font-bold leading-tight">Two counter stands</h3>
            <p>
              For a busy till or reception. Heavy acrylic, with a printed code as backup and two
              spare cards.
            </p>
            <p className={price}>Rs. 6,999</p>
            <p>Paid once. Free shipping across Pakistan.</p>
            <a
              href="#order"
              onClick={() => update({ kit: "stands" })}
              className={`${cardLink} bg-ink text-white hover:bg-brand-deep`}
            >
              Order the stands
            </a>
          </article>

          {PLAN_AVAILABLE && (
            <article className={`${card} bg-brand text-white`}>
              <h3 className="text-[26px] font-bold leading-tight">Managed plan</h3>
              <p className="text-[#e4ecff]">Two stands included, and we look after the rest.</p>
              <div role="group" aria-label="Billing" className="flex rounded-xl bg-brand-deep p-1">
                {(["monthly", "yearly"] as Billing[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={order.billing === option}
                    onClick={() => update({ billing: option })}
                    className="min-h-11 flex-1 cursor-pointer rounded-[9px] px-2 font-bold leading-tight focus-visible:outline-3 focus-visible:outline-sun aria-pressed:bg-white aria-pressed:text-brand"
                  >
                    {option === "monthly" ? "Monthly" : "Yearly, save 20%"}
                  </button>
                ))}
              </div>
              <p className={price}>{yearly ? "Rs. 3,999" : "Rs. 4,999"} a month</p>
              <p>{yearly ? "Billed yearly." : "Cancel anytime."}</p>
              <ul>
                {PLAN_INCLUDES.map((item) => (
                  <li key={item} className="border-t border-[#6f93f0] py-2.5">
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href="#order"
                onClick={() => update({ kit: "plan" })}
                className={`${cardLink} bg-white text-brand hover:bg-sky focus-visible:outline-sun`}
              >
                Start the plan
              </a>
            </article>
          )}
        </div>
      </section>

      {children}

      <section id="order" className="bg-sun">
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-20">
          <div className="flex flex-col gap-4.5">
            <h2 className={heading}>Your order is one WhatsApp message</h2>
            <p className="text-[19px]">
              Fill this in and we’ll write it for you. Kits ship the next business day.
            </p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="order-kit" className="font-bold">
                Kit
              </label>
              <select
                id="order-kit"
                value={order.kit}
                onChange={(e) => update({ kit: e.target.value as Kit })}
                className={field}
              >
                <option value="cards">Two pocket cards, Rs. 2,999</option>
                <option value="stands">Two counter stands, Rs. 6,999</option>
                {PLAN_AVAILABLE && (
                  <option value="plan">
                    Managed plan, {yearly ? "Rs. 3,999 a month, billed yearly" : "Rs. 4,999 a month"}
                  </option>
                )}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="order-business"
                label="Business name"
                autoComplete="organization"
                maxLength={80}
                value={order.business}
                error={errors.business}
                onChange={(business) => update({ business })}
              />
              <TextField
                id="order-city"
                label="City and area"
                maxLength={60}
                value={order.city}
                error={errors.city}
                onChange={(city) => update({ city })}
              />
            </div>
            {order.kit === "plan" && (
              <TextField
                id="order-mapsLink"
                label="Google Maps link"
                maxLength={300}
                value={order.mapsLink}
                error={errors.mapsLink}
                onChange={(mapsLink) => update({ mapsLink })}
              />
            )}
          </div>

          <div className="flex flex-col gap-4.5 rounded-[22px] bg-white p-6">
            <p className="text-xl font-bold">Your message to FRreviews</p>
            <p className="rounded-[18px_4px_18px_18px] bg-[#d9f7d2] p-4.5 text-lg wrap-anywhere">
              {message}
            </p>
            <a
              href={whatsAppUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleOpen}
              className="rounded-xl bg-[#0d6b3f] p-4 text-center font-bold text-white hover:bg-[#0a5632] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
            >
              Open in WhatsApp
            </a>
            <p className="text-[15px] text-ink-soft">
              Nothing is sent until you press send in WhatsApp.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
