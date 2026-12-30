"use client";

import { AWAY, CAFE, CUSTOMER, REGULARS, useCard } from "./loyalty";

function Row({ name, detail, visits }: { name: string; detail: string; visits: number }) {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-line py-3">
      <span>
        <span className="block text-lg font-bold leading-snug">{name}</span>
        <span className="text-ink-soft">{detail}</span>
      </span>
      <span className="shrink-0 font-bold tabular-nums">{visits} visits</span>
    </li>
  );
}

export function OwnerPage() {
  const { visits, rewards } = useCard();
  const regulars = [
    { name: CUSTOMER, visits: 7 + visits, last: visits > 0 ? "Just now" : "3 days ago" },
    ...REGULARS,
  ].sort((a, b) => b.visits - a.visits);

  return (
    <>
      <h1 className="mb-5 text-[32px] font-extrabold leading-tight tracking-[-0.02em]">{CAFE}</h1>
      <dl className="grid grid-cols-2 gap-3">
        <div className="flex flex-col-reverse justify-end rounded-[22px] bg-brand p-5 text-white">
          <dt>visits this month</dt>
          <dd className="text-5xl font-extrabold leading-none tracking-[-0.03em] tabular-nums">{186 + visits}</dd>
        </div>
        <div className="flex flex-col-reverse justify-end rounded-[22px] bg-sun p-5">
          <dt>rewards given</dt>
          <dd className="text-5xl font-extrabold leading-none tracking-[-0.03em] tabular-nums">{14 + rewards}</dd>
        </div>
      </dl>

      <section className="mt-6 rounded-[22px] bg-sky p-5">
        <h2 className="text-2xl font-bold leading-tight">Not back in 30 days</h2>
        <p className="mb-1 text-ink-soft">These customers used to come often.</p>
        <ul className="[&>li:last-child]:border-0 [&>li:last-child]:pb-0">
          {AWAY.map((c) => (
            <Row key={c.name} name={c.name} detail={`Last seen ${c.days} days ago`} visits={c.visits} />
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-bold leading-tight">Your regulars</h2>
        <ul>
          {regulars.map((c) => (
            <Row key={c.name} name={c.name} detail={c.last} visits={c.visits} />
          ))}
        </ul>
      </section>
    </>
  );
}
