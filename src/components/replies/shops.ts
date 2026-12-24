import { useMemo, useSyncExternalStore } from "react";

export interface Shop {
  id: string;
  name: string;
  phone: string;
  notes: string;
}

const KEY = "frreviews-reply-shops";
const CHANGED = "frreviews-shops-changed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parse(raw: string): Shop[] {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Shops are kept in this browser only, until the site has a database. */
export function useShops(): Shop[] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  return useMemo(() => parse(raw), [raw]);
}

/** Returns false when the browser refuses to store them. */
export function saveShops(shops: Shop[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(shops));
    window.dispatchEvent(new Event(CHANGED));
    return true;
  } catch {
    return false;
  }
}
