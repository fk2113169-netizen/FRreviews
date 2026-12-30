"use client";

import {
  AWAY,
  CAFE,
  CUSTOMER,
  EARLIER,
  MAX_TRIES,
  quickStamper,
  REGULARS,
  REWARD,
  STAFF,
  STAFF_IDS,
  unlock,
  useDemo,
} from "./loyalty";

const time = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Karachi",
});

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
  const { visits, rewards, tries, history } = useDemo();
  const locked = STAFF_IDS.filter((id) => tries[id] >= MAX_TRIES);
  const quick = quickStamper(history);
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

      {(quick || locked.length > 0) && (
        <section aria-label="Needs checking" className="mt-4 flex flex-col gap-3">
          {quick && (
            <div className="rounded-[22px] border-2 border-ink p-5">
              <h2 className="text-xl font-bold leading-tight">Check this</h2>
              <p>
                {STAFF[quick].name} gave {CUSTOMER} 3 stamps within 10 minutes.
              </p>
            </div>
          )}
          {locked.map((id) => (
            <div key={id} className="rounded-[22px] border-2 border-ink p-5">
              <h2 className="text-xl font-bold leading-tight">{STAFF[id].name} is locked</h2>
              <p className="mb-3">The wrong PIN was entered {MAX_TRIES} times.</p>
              <button
                type="button"
                onClick={() => unlock(id)}
                className="min-h-12 w-full cursor-pointer rounded-xl bg-brand font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
              >
                Unlock {STAFF[id].name}
              </button>
            </div>
          ))}
        </section>
      )}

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
        <h2 className="text-2xl font-bold leading-tight">Stamp history</h2>
        <p className="text-ink-soft">Every stamp shows who gave it. Staff can’t delete this.</p>
        <ul>
          {history.map((entry, i) => (
            <li key={history.length - i} className="border-b border-line py-3">
              <span className={`block text-lg font-bold leading-snug ${entry.undone ? "line-through" : ""}`}>
                {STAFF[entry.staff].name} gave {CUSTOMER} a{" "}
                {entry.action === "stamp" ? "stamp" : REWARD.toLowerCase()}
              </span>
              <span className="text-ink-soft">
                {time.format(entry.at)}
                {entry.undone && ", undone"}
              </span>
            </li>
          ))}
          {EARLIER.map((entry) => (
            <li key={entry.text} className="border-b border-line py-3">
              <span className="block text-lg font-bold leading-snug">{entry.text}</span>
              <span className="text-ink-soft">{entry.when}</span>
            </li>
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
