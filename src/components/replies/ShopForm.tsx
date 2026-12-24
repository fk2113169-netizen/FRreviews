"use client";

import { useState } from "react";
import { saveShops, type Shop } from "./shops";
import { errorText, field, primary, secondary } from "./styles";

interface ShopFormProps {
  shop?: Shop;
  shops: Shop[];
  onDone: (id?: string) => void;
}

export function ShopForm({ shop, shops, onDone }: ShopFormProps) {
  const [name, setName] = useState(shop?.name ?? "");
  const [phone, setPhone] = useState(shop?.phone ?? "");
  const [notes, setNotes] = useState(shop?.notes ?? "");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter the shop’s name.");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 14) {
      return setError("Enter the owner’s WhatsApp number, such as 0300 1234567.");
    }
    const saved: Shop = {
      id: shop?.id ?? crypto.randomUUID(),
      name: name.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
    };
    const next = shop ? shops.map((s) => (s.id === shop.id ? saved : s)) : [...shops, saved];
    if (!saveShops(next)) return setError("This browser won’t save shops. Try a normal window.");
    onDone(saved.id);
  }

  function handleRemove() {
    if (!shop || !window.confirm(`Remove ${shop.name} from this browser?`)) return;
    if (saveShops(shops.filter((s) => s.id !== shop.id))) onDone();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-[22px] bg-mist p-6">
      <h2 className="text-2xl font-bold">{shop ? "Edit shop" : "Add a shop"}</h2>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="shop-name" className="font-bold">Shop name</label>
        <input id="shop-name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="shop-phone" className="font-bold">Owner’s WhatsApp number</label>
        <input id="shop-phone" type="tel" maxLength={25} value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="shop-notes" className="font-bold">What the AI should know</label>
        <textarea id="shop-notes" rows={4} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} aria-describedby="shop-notes-help" className={`${field} py-3`} />
        <p id="shop-notes-help" className="text-[15px] text-ink-soft">
          What they sell, how the owner likes to sound, and a public number for complaints.
        </p>
      </div>
      {error && <p role="alert" className={errorText}>{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={primary}>Save shop</button>
        {(shop || shops.length > 0) && (
          <button type="button" onClick={() => onDone(shop?.id)} className={secondary}>Cancel</button>
        )}
        {shop && <button type="button" onClick={handleRemove} className={secondary}>Remove shop</button>}
      </div>
      <p className="text-[15px] text-ink-soft">Shops are saved in this browser only.</p>
    </form>
  );
}
