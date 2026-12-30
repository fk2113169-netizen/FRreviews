import { useMemo, useSyncExternalStore } from "react";

// Sample data for the sales demo. Nothing here is a real shop or customer, and
// changes are kept in this browser only.

export const CAFE = "Corner Cafe";
export const STAMPS_NEEDED = 10;
export const REWARD = "Free coffee";
export const CUSTOMER = "Ayesha";

export const REGULARS = [
  { name: "Bilal", visits: 14, last: "Yesterday" },
  { name: "Sana", visits: 11, last: "2 days ago" },
  { name: "Hamza", visits: 8, last: "4 days ago" },
];

export const AWAY = [
  { name: "Usman", visits: 12, days: 33 },
  { name: "Hira", visits: 9, days: 41 },
  { name: "Danish", visits: 6, days: 58 },
];

export const STAFF = {
  hassan: { name: "Hassan", pin: "1234" },
  maryam: { name: "Maryam", pin: "5678" },
} as const;
export type StaffId = keyof typeof STAFF;
export const STAFF_IDS = Object.keys(STAFF) as StaffId[];
export const MAX_TRIES = 3;

// Shown under anything done during the demo, so the history never looks empty.
export const EARLIER = [
  { text: "Hassan gave Bilal a stamp", when: "Yesterday, 6:40 pm" },
  { text: "Maryam gave Sana a free coffee", when: "Yesterday, 5:15 pm" },
];

export interface Entry {
  staff: StaffId;
  action: "stamp" | "reward";
  at: number;
  undone: boolean;
}

interface Demo {
  stamps: number;
  visits: number;
  rewards: number;
  /** Who is signed in on the staff screen. */
  staff: StaffId | null;
  /** Wrong PINs in a row. */
  tries: Record<StaffId, number>;
  /** Newest first. Undone entries stay, so nothing can be hidden. */
  history: Entry[];
}

// Starts three stamps short, so a full card takes a few seconds to show.
const START: Demo = {
  stamps: 7,
  visits: 0,
  rewards: 0,
  staff: null,
  tries: { hassan: 0, maryam: 0 },
  history: [],
};
const KEY = "frreviews-loyalty-demo-2";
const CHANGED = "frreviews-loyalty-demo-changed";

// Used when the browser blocks storage. Pages then still share it while open.
let memory = JSON.stringify(START);

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function parse(raw: string): Demo {
  try {
    const demo = JSON.parse(raw);
    const counts = [demo.stamps, demo.visits, demo.rewards, demo.tries.hassan, demo.tries.maryam];
    const valid =
      counts.every((n) => Number.isInteger(n) && n >= 0) &&
      demo.stamps <= STAMPS_NEEDED &&
      (demo.staff === null || demo.staff in STAFF) &&
      Array.isArray(demo.history);
    return valid ? demo : START;
  } catch {
    return START;
  }
}

function save(demo: Demo) {
  memory = JSON.stringify(demo);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Kept in memory instead.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

export function useDemo(): Demo {
  const raw = useSyncExternalStore(subscribe, read, () => JSON.stringify(START));
  return useMemo(() => parse(raw), [raw]);
}

/** Checks a PIN and signs the person in. Returns false when it is wrong or locked. */
export function signIn(id: StaffId, pin: string): boolean {
  const demo = parse(read());
  if (demo.tries[id] >= MAX_TRIES) return false;
  const right = pin === STAFF[id].pin;
  save({
    ...demo,
    staff: right ? id : null,
    tries: { ...demo.tries, [id]: right ? 0 : demo.tries[id] + 1 },
  });
  return right;
}

export function signOut() {
  save({ ...parse(read()), staff: null });
}

/** Done by the owner, after three wrong PINs. */
export function unlock(id: StaffId) {
  const demo = parse(read());
  save({ ...demo, tries: { ...demo.tries, [id]: 0 } });
}

export function addStamp() {
  const demo = parse(read());
  if (!demo.staff || demo.stamps >= STAMPS_NEEDED) return;
  save({
    ...demo,
    stamps: demo.stamps + 1,
    visits: demo.visits + 1,
    history: [{ staff: demo.staff, action: "stamp", at: Date.now(), undone: false }, ...demo.history],
  });
}

export function giveReward() {
  const demo = parse(read());
  if (!demo.staff || demo.stamps < STAMPS_NEEDED) return;
  save({
    ...demo,
    stamps: 0,
    rewards: demo.rewards + 1,
    history: [{ staff: demo.staff, action: "reward", at: Date.now(), undone: false }, ...demo.history],
  });
}

/** Staff can take back only the newest entry, and only their own. */
export function canUndo({ staff, history }: Demo): boolean {
  return history.length > 0 && !history[0].undone && history[0].staff === staff;
}

export function undo() {
  const demo = parse(read());
  if (!canUndo(demo)) return;
  const [latest, ...older] = demo.history;
  const history = [{ ...latest, undone: true }, ...older];
  save(
    latest.action === "stamp"
      ? { ...demo, stamps: demo.stamps - 1, visits: demo.visits - 1, history }
      : { ...demo, stamps: STAMPS_NEEDED, rewards: demo.rewards - 1, history }
  );
}

const QUICK = 10 * 60 * 1000;

/** The first staff member who gave three stamps within ten minutes, if any. */
export function quickStamper(history: Entry[]): StaffId | undefined {
  return STAFF_IDS.find((id) => {
    const times = history
      .filter((e) => e.staff === id && e.action === "stamp" && !e.undone)
      .map((e) => e.at);
    return times.some((at, i) => i + 2 < times.length && at - times[i + 2] <= QUICK);
  });
}

export function resetDemo() {
  save(START);
}
