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

interface Card {
  stamps: number;
  visits: number;
  rewards: number;
  last: "stamp" | "reward" | null;
}

// Starts three stamps short, so a full card takes a few seconds to show.
const START: Card = { stamps: 7, visits: 0, rewards: 0, last: null };
const KEY = "frreviews-loyalty-demo";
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

function parse(raw: string): Card {
  try {
    const card = JSON.parse(raw);
    const valid = [card.stamps, card.visits, card.rewards].every((n) => Number.isInteger(n) && n >= 0);
    return valid && card.stamps <= STAMPS_NEEDED ? card : START;
  } catch {
    return START;
  }
}

function save(card: Card) {
  memory = JSON.stringify(card);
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

export function useCard(): Card {
  const raw = useSyncExternalStore(subscribe, read, () => JSON.stringify(START));
  return useMemo(() => parse(raw), [raw]);
}

export function addStamp() {
  const card = parse(read());
  if (card.stamps >= STAMPS_NEEDED) return;
  save({ ...card, stamps: card.stamps + 1, visits: card.visits + 1, last: "stamp" });
}

export function giveReward() {
  const card = parse(read());
  if (card.stamps < STAMPS_NEEDED) return;
  save({ ...card, stamps: 0, rewards: card.rewards + 1, last: "reward" });
}

export function undo() {
  const card = parse(read());
  if (card.last === "stamp") {
    save({ ...card, stamps: card.stamps - 1, visits: card.visits - 1, last: null });
  } else if (card.last === "reward") {
    save({ ...card, stamps: STAMPS_NEEDED, rewards: card.rewards - 1, last: null });
  }
}

export function resetDemo() {
  save(START);
}
