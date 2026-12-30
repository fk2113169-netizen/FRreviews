import { redirect } from "next/navigation";
import { ownerPage } from "@/components/owner/OwnerFrame";
import { replyLink } from "@/lib/contact-link";
import { getOverview, type CustomerRow } from "@/lib/owner";

function seen(days: number): string {
  if (days < 1) return "Seen in the last day";
  return days === 1 ? "Last seen 1 day ago" : `Last seen ${days} days ago`;
}

function Customer({ customer, shop, invite }: { customer: CustomerRow; shop: string; invite: boolean }) {
  const chat = replyLink(
    `+${customer.phone}`,
    invite
      ? `Hi ${customer.name}, this is ${shop}. We haven’t seen you for a while. Your stamp card is still here whenever you visit.`
      : `Hi ${customer.name}, this is ${shop}.`
  );
  return (
    <li className="flex items-center justify-between gap-4 border-b border-line py-3">
      <span className="min-w-0">
        <span className="block text-lg font-bold leading-snug wrap-anywhere">{customer.name}</span>
        <span className="text-ink-soft">
          {customer.visits} {customer.visits === 1 ? "visit" : "visits"}. {seen(customer.daysAway)}
        </span>
      </span>
      {chat && (
        <a href={chat.href} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${customer.name}`} className="flex min-h-11 shrink-0 items-center font-bold text-[#0d6b3f] underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink">
          WhatsApp
        </a>
      )}
    </li>
  );
}

export default function OwnerHomePage() {
  return ownerPage(async (shop) => {
    if (!shop.loyalty_on) redirect("/owner/messages");
    const { visits, rewards, away, regulars } = await getOverview(shop.id);
    return (
      <>
        <h1 className="sr-only">Customers</h1>
        <dl className="grid grid-cols-2 gap-3">
          <div className="flex flex-col-reverse justify-end rounded-[22px] bg-brand p-5 text-white">
            <dt>visits this month</dt>
            <dd className="text-5xl font-extrabold leading-none tracking-[-0.03em] tabular-nums">{visits}</dd>
          </div>
          <div className="flex flex-col-reverse justify-end rounded-[22px] bg-sun p-5">
            <dt>rewards this month</dt>
            <dd className="text-5xl font-extrabold leading-none tracking-[-0.03em] tabular-nums">{rewards}</dd>
          </div>
        </dl>

        <section className="mt-6 rounded-[22px] bg-sky p-5">
          <h2 className="text-2xl font-bold leading-tight">Not back in 30 days</h2>
          <p className="text-ink-soft">People who came 3 times or more, then stopped.</p>
          {away.length ? (
            <ul className="mt-1 [&>li:last-child]:border-0 [&>li:last-child]:pb-0">
              {away.map((c) => <Customer key={c.id} customer={c} shop={shop.name} invite />)}
            </ul>
          ) : (
            <p className="mt-3 font-bold">Nobody right now.</p>
          )}
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-bold leading-tight">Your regulars</h2>
          {regulars.length ? (
            <ul>{regulars.map((c) => <Customer key={c.id} customer={c} shop={shop.name} invite={false} />)}</ul>
          ) : (
            <p className="mt-2 text-ink-soft">Customers appear here after their first stamp.</p>
          )}
        </section>
      </>
    );
  });
}
