"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { StaffRow } from "@/lib/owner";
import { callOwner } from "./call";

const field =
  "min-h-13 w-full rounded-xl border-2 border-ink bg-white px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";
const primary =
  "min-h-13 cursor-pointer rounded-xl bg-brand px-5 font-bold text-white hover:bg-brand-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60";
const link =
  "min-h-11 cursor-pointer font-bold text-brand underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink disabled:opacity-60";

const digits = (value: string) => value.replace(/\D/g, "").slice(0, 4);

export function StaffManager({ staff }: { staff: StaffRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [editing, setEditing] = useState("");
  const [newPin, setNewPin] = useState("");
  const [staffLink, setStaffLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(body: object, success: string) {
    setBusy(true);
    setError("");
    setNote("");
    const answer = await callOwner(body);
    if (answer.error) setError(answer.error);
    else {
      setNote(success);
      router.refresh();
    }
    setBusy(false);
    return answer;
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const answer = await run({ action: "addStaff", name, pin }, `${name.trim()} was added.`);
    if (answer.error) return;
    setName("");
    setPin("");
  }

  async function makeLink() {
    if (!window.confirm("Make a new staff link? Any older link stops working, and staff will be signed out.")) return;
    const answer = await run({ action: "staffLink" }, "");
    if (answer.link) {
      setStaffLink(answer.link);
      setCopied(false);
    }
  }

  return (
    <>
      <section>
        <h2 className="text-2xl font-bold leading-tight">Your staff</h2>
        <p aria-live="polite" className={`mt-1 min-h-6 font-semibold ${error ? "text-[#8f1010]" : ""}`}>
          {error || note}
        </p>
        {staff.length === 0 && <p className="text-ink-soft">Add each person who gives stamps.</p>}
        <ul>
          {staff.map((person) => (
            <li key={person.id} className="border-b border-line py-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="min-w-0 text-lg font-bold wrap-anywhere">{person.name}</span>
                <span className="shrink-0 text-ink-soft">
                  {person.stampsToday} {person.stampsToday === 1 ? "stamp" : "stamps"} today
                </span>
              </div>
              {person.locked && <p className="font-semibold text-[#8f1010]">Locked after 3 wrong PINs</p>}
              <div className="flex flex-wrap gap-x-6">
                {person.locked && (
                  <button type="button" disabled={busy} className={link} onClick={() => run({ action: "unlock", id: person.id }, `${person.name} is unlocked.`)}>
                    Unlock
                  </button>
                )}
                <button type="button" disabled={busy} className={link} onClick={() => { setEditing(editing === person.id ? "" : person.id); setNewPin(""); }}>
                  Change PIN
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={link}
                  onClick={() => {
                    if (window.confirm(`Remove ${person.name}? They are signed out straight away. Their past stamps stay in your records.`)) {
                      run({ action: "removeStaff", id: person.id }, `${person.name} was removed.`);
                    }
                  }}
                >
                  Remove
                </button>
              </div>
              {editing === person.id && (
                <form
                  className="mt-2 flex items-end gap-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const answer = await run({ action: "setPin", id: person.id, pin: newPin }, `${person.name} has a new PIN.`);
                    if (!answer.error) setEditing("");
                  }}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <label htmlFor="new-pin" className="font-bold">New 4-number PIN</label>
                    <input id="new-pin" inputMode="numeric" autoComplete="off" value={newPin} onChange={(e) => setNewPin(digits(e.target.value))} className={field} />
                  </div>
                  <button type="submit" disabled={busy || newPin.length < 4} className={primary}>Save</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={add} className="mt-6 flex flex-col gap-4 rounded-[22px] bg-mist p-5">
        <h2 className="text-xl font-bold leading-tight">Add someone</h2>
        <div className="grid grid-cols-[1fr_8rem] gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="staff-name" className="font-bold">Name</label>
            <input id="staff-name" autoComplete="off" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="staff-pin" className="font-bold">4-number PIN</label>
            <input id="staff-pin" inputMode="numeric" autoComplete="off" value={pin} onChange={(e) => setPin(digits(e.target.value))} className={field} />
          </div>
        </div>
        <button type="submit" disabled={busy || pin.length < 4 || name.trim().length < 2} className={primary}>Add to staff</button>
      </form>

      <section className="mt-6 rounded-[22px] bg-sky p-5">
        <h2 className="text-xl font-bold leading-tight">Staff link</h2>
        <p className="mb-3 mt-1">Open this link on the phone your staff use. They still need their own PIN.</p>
        {staffLink ? (
          <>
            <p className="mb-3 rounded-xl bg-white p-3.5 wrap-anywhere">{staffLink}</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className={primary}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(staffLink);
                    setCopied(true);
                  } catch {
                    setError("Couldn’t copy. Press and hold the link to copy it.");
                  }
                }}
              >
                {copied ? "Copied" : "Copy link"}
              </button>
              <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Staff link for giving stamps. Keep it private: ${staffLink}`)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-13 items-center rounded-xl bg-[#0d6b3f] px-5 font-bold text-white hover:bg-[#0a5632] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink">
                Send on WhatsApp
              </a>
            </div>
            <p className="mt-3 text-[15px]">Save it now. For safety, it won’t be shown again.</p>
          </>
        ) : (
          <button type="button" disabled={busy} onClick={makeLink} className={primary}>Make a staff link</button>
        )}
      </section>
    </>
  );
}
