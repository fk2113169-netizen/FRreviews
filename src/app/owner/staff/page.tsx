import { redirect } from "next/navigation";
import { ownerPage } from "@/components/owner/OwnerFrame";
import { StaffManager } from "@/components/owner/StaffManager";
import { getStaffReport, type DayRow } from "@/lib/owner";

const dayName = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const time = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Karachi",
});
const showDay = (day: string) => dayName.format(new Date(`${day}T00:00:00Z`));
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function byDay(rows: DayRow[]): [string, DayRow[]][] {
  const days = new Map<string, DayRow[]>();
  for (const row of rows) days.set(row.day, [...(days.get(row.day) ?? []), row]);
  return [...days];
}

export default function OwnerStaffPage() {
  return ownerPage(async (shop) => {
    if (!shop.loyalty_on) redirect("/owner/messages");
    const { staff, days, history, quick } = await getStaffReport(shop.id);
    return (
      <>
        <h1 className="sr-only">Staff</h1>
        {quick.length > 0 && (
          <section className="mb-6 rounded-[22px] border-2 border-ink p-5">
            <h2 className="text-xl font-bold leading-tight">Check this</h2>
            <ul>
              {quick.map((q) => (
                <li key={`${q.staff}-${q.customer}-${q.day}`}>
                  {q.staff} gave {q.customer} 3 stamps within 10 minutes on {showDay(q.day)}.
                </li>
              ))}
            </ul>
          </section>
        )}

        <StaffManager staff={staff} />

        <section className="mt-9">
          <h2 className="text-2xl font-bold leading-tight">Stamps each day</h2>
          {days.length === 0 && <p className="mt-2 text-ink-soft">Nothing yet. The last 30 days show here.</p>}
          {byDay(days).map(([day, rows]) => (
            <div key={day} className="mt-4">
              <h3 className="font-bold">{showDay(day)}</h3>
              <ul>
                {rows.map((row, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                    <span className="min-w-0 wrap-anywhere">{row.name}</span>
                    <span className="shrink-0 text-right">
                      <strong className="tabular-nums">{count(row.stamps, "stamp")}</strong>
                      {row.rewards > 0 && `, ${count(row.rewards, "reward")}`}
                      {row.undone > 0 && `, ${row.undone} undone`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="mt-9">
          <h2 className="text-2xl font-bold leading-tight">Latest activity</h2>
          <p className="text-ink-soft">Staff can’t delete anything here.</p>
          <ul>
            {history.map((entry) => (
              <li key={entry.id} className="border-b border-line py-3">
                <span className={`block font-bold leading-snug wrap-anywhere ${entry.undone ? "line-through" : ""}`}>
                  {entry.staff} gave {entry.customer} {entry.action === "stamp" ? "a stamp" : "their reward"}
                </span>
                <span className="text-[15px] text-ink-soft">
                  {time.format(new Date(entry.at))}
                  {entry.undone && ", undone"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  });
}
