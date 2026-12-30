"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { describeOrder, KITS, rupees, STATUSES, type Order, type OrderStatus } from "@/lib/orders";
import { whatsAppUrl } from "@/lib/whatsapp";
import { callAdmin } from "./call";

const TAB: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "To send",
  sent: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
const EMPTY: Record<OrderStatus, string> = {
  new: "No new orders. They appear here as soon as someone orders on the site.",
  confirmed: "Nothing waiting to be sent.",
  sent: "Nothing on the way.",
  delivered: "Delivered orders are kept here.",
  cancelled: "No cancelled orders.",
};
const FORWARD: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  new: { to: "confirmed", label: "Confirm order" },
  confirmed: { to: "sent", label: "Mark as sent" },
  sent: { to: "delivered", label: "Mark as delivered" },
};
const BACK: Partial<Record<OrderStatus, OrderStatus>> = {
  confirmed: "new",
  sent: "confirmed",
  delivered: "sent",
  cancelled: "new",
};

const time = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Karachi",
});

const link =
  "inline-flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink disabled:opacity-60";

/** Only real Google links are clickable, since customers type this themselves. */
function isGoogleLink(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return protocol === "https:" && ["google.com", "goo.gl", "g.page"].some((h) => hostname === h || hostname.endsWith(`.${h}`));
}

interface OrderListProps {
  status: OrderStatus;
  orders: Order[];
  counts: Record<OrderStatus, number>;
}

export function OrderList({ status, orders, counts }: OrderListProps) {
  const router = useRouter();
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [refreshing, startRefresh] = useTransition();
  const refresh = () => startRefresh(() => router.refresh());

  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, [router]);

  async function move(order: Order, to: OrderStatus) {
    if (to === "cancelled" && !window.confirm(`Cancel order ${order.code} from ${order.business}?`)) return;
    setSavingId(order.id);
    setError((await callAdmin({ action: "move", id: order.id, from: order.status, to })) ?? "");
    refresh();
    setSavingId("");
  }

  return (
    <>
      <header className="mb-5 flex items-center justify-between gap-4">
        <Logo size="small" />
        <button type="button" className={`${link} text-brand`} onClick={async () => { await callAdmin({ action: "signOut" }); router.refresh(); }}>
          Sign out
        </button>
      </header>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6">
        <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">Orders</h1>
        <button type="button" disabled={refreshing} onClick={refresh} className={`${link} text-brand`}>
          {refreshing ? "Checking…" : "Check for new orders"}
        </button>
      </div>

      <nav aria-label="Order steps" className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-mist p-1 sm:grid-cols-5">
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin?show=${s}`}
            prefetch={false}
            aria-current={s === status ? "page" : undefined}
            className="flex min-h-11 items-center justify-between gap-2 rounded-[9px] px-3 font-bold focus-visible:outline-3 focus-visible:outline-ink aria-[current=page]:bg-brand aria-[current=page]:text-white"
          >
            {TAB[s]}
            <span className="tabular-nums">{counts[s]}</span>
          </Link>
        ))}
      </nav>
      {error && <p role="alert" className="mb-4 font-semibold text-[#8f1010]">{error}</p>}

      {orders.length === 0 ? (
        <p className="rounded-[22px] bg-mist p-6 text-lg">{EMPTY[status]}</p>
      ) : (
        <ul className="grid items-start gap-4 lg:grid-cols-2">
          {orders.map((order) => {
            const next = FORWARD[order.status];
            const back = BACK[order.status];
            const kit = KITS[order.kit];
            const hello = `Hi ${order.name}, this is the FRreviews team. Thank you for your order ${order.code}: ${describeOrder(order.kit, order.quantity)}, ${rupees(order.total)}${kit.monthly ? " a month" : ""}. Can we confirm your payment and delivery details?`;
            const busy = savingId === order.id || refreshing;
            return (
              <li key={order.id} className="min-w-0 rounded-[22px] border-2 border-line p-5">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="min-w-0 text-xl font-bold leading-snug wrap-anywhere">{order.business}</h2>
                  <span className="shrink-0 text-xl font-extrabold tabular-nums">
                    {rupees(order.total)}
                    {kit.monthly && <span className="text-base"> a month</span>}
                  </span>
                </div>
                <p className="text-[15px] text-ink-soft">
                  {order.code}, {time.format(new Date(order.createdAt))}
                </p>
                <p className="mt-3 text-lg font-bold">
                  {describeOrder(order.kit, order.quantity)}
                </p>

                <div className="my-4 rounded-xl bg-sky p-4 wrap-anywhere">
                  <p className="font-bold">Deliver to</p>
                  <p>{order.name}</p>
                  <p>{order.address}</p>
                  <p>{order.city}</p>
                </div>
                {order.mapsLink && (
                  <p className="wrap-anywhere">
                    Google Maps:{" "}
                    {isGoogleLink(order.mapsLink) ? (
                      <a href={order.mapsLink} target="_blank" rel="noopener noreferrer" className="font-bold text-brand underline underline-offset-4">Open</a>
                    ) : (
                      order.mapsLink
                    )}
                  </p>
                )}

                <p className="mt-2 font-bold">Contact the customer</p>
                <div className="flex flex-wrap items-center gap-x-6">
                  <a
                    href={whatsAppUrl(hello, order.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${link} text-[#0d6b3f]`}
                  >
                    WhatsApp
                  </a>
                  {order.email && (
                    <a
                      href={`mailto:${encodeURIComponent(order.email).replace("%40", "@")}?subject=${encodeURIComponent(`Your FRreviews order ${order.code}`)}&body=${encodeURIComponent(hello)}`}
                      className={`${link} text-brand`}
                    >
                      Email
                    </a>
                  )}
                  <a href={`tel:+${order.phone}`} className={`${link} text-brand`}>Call +{order.phone}</a>
                </div>
                {next && (
                  <button type="button" disabled={busy} onClick={() => move(order, next.to)} className="mt-3 min-h-13 w-full cursor-pointer rounded-xl bg-brand px-5 font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60">
                    {next.label}
                  </button>
                )}
                <div className="mt-1 flex flex-wrap justify-between gap-x-6">
                  {back && (
                    <button type="button" disabled={busy} onClick={() => move(order, back)} className={`${link} text-brand`}>
                      Move back to {TAB[back].toLowerCase()}
                    </button>
                  )}
                  {(order.status === "new" || order.status === "confirmed") && (
                    <button type="button" disabled={busy} onClick={() => move(order, "cancelled")} className={`${link} text-[#8f1010]`}>
                      Cancel order
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
