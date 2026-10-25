"use client";

import { useState } from "react";
import { X, CheckCircle2, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";
import { orderSchema, type OrderInput } from "@/lib/validations/schemas";
import { sanitizeText } from "@/lib/security/sanitizer";

interface OrderModalProps {
  isOpen: boolean;
  initialPlan?: string;
  onClose: () => void;
}

export function OrderModal({ isOpen, initialPlan = "automated_monthly", onClose }: OrderModalProps) {
  const [plan, setPlan] = useState<"starter" | "pro" | "automated_monthly" | "automated_annual">(
    (initialPlan as "starter" | "pro" | "automated_monthly" | "automated_annual") || "automated_monthly"
  );
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Islamabad");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState<{
    orderId: string;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const formData: OrderInput = {
      plan,
      businessName: sanitizeText(businessName),
      contactName: sanitizeText(contactName),
      phone: sanitizeText(phone),
      email: sanitizeText(email),
      city: sanitizeText(city),
      address: sanitizeText(address),
      notes: notes ? sanitizeText(notes) : undefined,
    };

    // Client-side Zod validation
    const validation = orderSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        const field = String(err.path[0]);
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrors({ form: data.error || "Submission failed. Please check your inputs." });
      } else {
        setSuccessResult({
          orderId: data.orderId,
          message: data.message,
        });
      }
    } catch {
      setErrors({ form: "Network error. Please try again or message us on WhatsApp." });
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetAndClose() {
    setSuccessResult(null);
    setBusinessName("");
    setContactName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setNotes("");
    setErrors({});
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-2xl border border-surface-container max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute top-5 right-5 p-2 rounded-full text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {successResult ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-secondary-container/60 text-secondary mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="font-heading font-extrabold text-2xl text-on-surface">
              Order Confirmed!
            </h3>
            <p className="text-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
              {successResult.message}
            </p>
            <div className="p-3 rounded-xl bg-surface-container-low font-mono text-xs text-on-surface font-semibold max-w-xs mx-auto">
              Reference: <span className="text-primary-container">{successResult.orderId}</span>
            </div>
            <div className="pt-4">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-3 rounded-xl bg-primary-container text-on-primary font-bold text-sm shadow hover:bg-primary transition-all"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-primary-fixed text-primary flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-mono text-xs font-bold text-primary uppercase tracking-wider">
                FRreviews Hardware Dispatch
              </span>
            </div>

            <h3 className="font-heading font-bold text-xl sm:text-2xl text-on-surface mb-1">
              Order Your NFC Hardware Kit
            </h3>
            <p className="text-xs sm:text-sm text-on-surface-variant mb-6">
              Pre-configured with your Google Maps listing. Ready to use out of the box in under 60 seconds.
            </p>

            {errors.form && (
              <div className="mb-4 p-3 rounded-xl bg-error-container/40 border border-error/30 text-error flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errors.form}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Plan Selection */}
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Select Hardware / Subscription Plan
                </label>
                <select
                  value={plan}
                  onChange={(e) =>
                    setPlan(
                      e.target.value as "starter" | "pro" | "automated_monthly" | "automated_annual"
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                >
                  <option value="automated_monthly">
                    Automated Engine (14-Day Free Trial + Free Hardware) - Rs. 4,999/mo
                  </option>
                  <option value="automated_annual">
                    Automated Engine Annual Pass (Save 20%) - Rs. 3,999/mo
                  </option>
                  <option value="pro">Countertop Pro Stand Kit (Rs. 6,999 one-time)</option>
                  <option value="starter">Starter Hardware Pocket Cards (Rs. 2,999 one-time)</option>
                </select>
              </div>

              {/* Business Name */}
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Business Name (as it appears on Google Maps)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aesthetic Dental Studio"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                />
                {errors.businessName && (
                  <p className="text-[11px] text-error mt-1">{errors.businessName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Contact Name */}
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Contact Person Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ayesha Khan"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                  />
                  {errors.contactName && (
                    <p className="text-[11px] text-error mt-1">{errors.contactName}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 0300 1234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                  />
                  {errors.phone && <p className="text-[11px] text-error mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Business Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="contact@business.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                  />
                  {errors.email && <p className="text-[11px] text-error mt-1">{errors.email}</p>}
                </div>

                {/* City */}
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    City in Pakistan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Islamabad / Lahore / Karachi"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                  />
                  {errors.city && <p className="text-[11px] text-error mt-1">{errors.city}</p>}
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Shipping Delivery Address
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Complete street address or clinic/shop suite number"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                ></textarea>
                {errors.address && <p className="text-[11px] text-error mt-1">{errors.address}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-4 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-bold text-sm shadow-md transition-all active:scale-98 disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registering Order...</span>
                  </>
                ) : (
                  <span>Confirm Hardware Order</span>
                )}
              </button>

              <p className="text-center text-[10px] text-outline font-mono">
                Encrypted Submission • Zero Spam • Dispatch in 24h across Pakistan
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
