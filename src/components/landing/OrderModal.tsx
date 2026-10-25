"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Store,
  User,
  MapPin,
  Phone,
  Link as LinkIcon,
  FileText,
} from "lucide-react";
import { whatsAppOrderSchema, type WhatsAppOrderInput } from "@/lib/validations/schemas";
import { sanitizeText } from "@/lib/security/sanitizer";

export type PricingTier = "starter" | "pro" | "automated";

export interface PlanConfig {
  id: PricingTier;
  name: string;
  priceTag: string;
  fullLabel: string;
  badge?: string;
}

export const PRICING_TIERS: Record<PricingTier, PlanConfig> = {
  starter: {
    id: "starter",
    name: "Starter Pack",
    priceTag: "Rs. 2,999 One-time",
    fullLabel: "Starter Pack (Rs. 2,999 One-time)",
  },
  pro: {
    id: "pro",
    name: "Premium Display",
    priceTag: "Rs. 6,999 One-time",
    fullLabel: "Premium Display (Rs. 6,999 One-time)",
  },
  automated: {
    id: "automated",
    name: "Automated Engine",
    priceTag: "Rs. 4,999/month - Rs. 0 Hardware",
    fullLabel: "Automated Engine (Rs. 4,999/month - Rs. 0 Hardware)",
    badge: "Recommended",
  },
};

interface OrderModalProps {
  isOpen: boolean;
  initialPlan?: string;
  onClose: () => void;
}

function normalizePlanId(plan?: string): PricingTier {
  if (plan === "starter") return "starter";
  if (plan === "pro") return "pro";
  return "automated";
}

interface OrderModalDialogProps {
  initialPlan: string;
  onClose: () => void;
}

function OrderModalDialog({ initialPlan, onClose }: OrderModalDialogProps) {
  const [selectedPlan, setSelectedPlan] = useState<PricingTier>(() => normalizePlanId(initialPlan));
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [cityArea, setCityArea] = useState("");
  const [phone, setPhone] = useState("");
  const [googleMapsLink, setGoogleMapsLink] = useState("");
  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [waLink, setWaLink] = useState<string | null>(null);

  // Handle escape key to close modal
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    // 1. Sanitize user inputs to strip control characters & HTML
    const sanitizedData = {
      fullName: sanitizeText(fullName).replace(/[\r\n]+/g, " "),
      businessName: sanitizeText(businessName).replace(/[\r\n]+/g, " "),
      cityArea: sanitizeText(cityArea).replace(/[\r\n]+/g, " "),
      phone: sanitizeText(phone).replace(/[\r\n]+/g, ""),
      googleMapsLink: sanitizeText(googleMapsLink).replace(/[\r\n]+/g, ""),
      notes: sanitizeText(notes),
      plan: selectedPlan,
    };

    // 2. Strict Zod Validation
    const validation = whatsAppOrderSchema.safeParse(sanitizedData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const field = String(issue.path[0]);
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    const validData: WhatsAppOrderInput = validation.data;

    // 3. Construct Formatted WhatsApp Message
    const tierConfig = PRICING_TIERS[validData.plan] || PRICING_TIERS.automated;
    const tierAndPrice = tierConfig.fullLabel;
    const mapsLinkText =
      validData.googleMapsLink && validData.googleMapsLink.trim().length > 0
        ? validData.googleMapsLink.trim()
        : "Will share in chat";
    const notesText =
      validData.notes && validData.notes.trim().length > 0
        ? validData.notes.trim()
        : "Standard package";

    const formattedMessage = [
      "*New Order - FRreviews* 🚀",
      "--------------------------",
      `*Selected Plan:* ${tierAndPrice}`,
      `*Name:* ${validData.fullName}`,
      `*Business:* ${validData.businessName}`,
      `*Location:* ${validData.cityArea}`,
      `*Contact:* ${validData.phone}`,
      `*Google Maps Link:* ${mapsLinkText}`,
      `*Notes:* ${notesText}`,
      "--------------------------",
      "Please confirm my order and share payment details.",
    ].join("\n");

    // 4. Resolve Target WhatsApp Number
    const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923337393471";
    const targetWhatsAppNumber = rawNumber.replace(/^\+/, "").replace(/^0/, "92");

    // 5. Build Deep Link & Trigger Redirect
    const encodedMessage = encodeURIComponent(formattedMessage);
    const deepLinkUrl = `https://wa.me/${targetWhatsAppNumber}?text=${encodedMessage}`;

    setSubmittedMessage(formattedMessage);
    setWaLink(deepLinkUrl);

    // Redirect user to WhatsApp
    window.open(deepLinkUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        aria-hidden="true"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full max-w-xl bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-2xl border border-surface-container my-auto z-10 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-outline hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedMessage && waLink ? (
          /* Success / WhatsApp Redirect Confirmation Screen */
          <div className="py-4 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-[#25D366]/15 text-[#25D366] mx-auto flex items-center justify-center shadow-inner">
              <MessageCircle className="w-8 h-8 fill-[#25D366]" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/40 text-secondary font-mono text-[11px] font-bold uppercase tracking-wider mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Order Formatted
              </span>
              <h3
                id="order-modal-title"
                className="font-heading font-extrabold text-2xl text-on-surface"
              >
                Opening WhatsApp...
              </h3>
              <p className="text-xs sm:text-sm text-on-surface-variant max-w-md mx-auto mt-1 leading-relaxed">
                We&apos;ve pre-filled your exact order specs. Tap send in WhatsApp to finalize your dispatch details with our team.
              </p>
            </div>

            {/* Message Preview Box */}
            <div className="bg-surface-container-low rounded-2xl p-4 text-left border border-outline-variant/30 max-h-48 overflow-y-auto">
              <div className="font-mono text-[11px] text-outline font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>WhatsApp Order Preview</span>
                <span className="text-[#25D366]">Ready to Send</span>
              </div>
              <pre className="font-mono text-xs text-on-surface whitespace-pre-wrap leading-relaxed select-all">
                {submittedMessage}
              </pre>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Open WhatsApp Again</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1" />
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer"
              >
                Done / Close
              </button>
            </div>
          </div>
        ) : (
          /* Order Form Screen */
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-[#25D366]/15 text-[#25D366] flex items-center justify-center">
                <MessageCircle className="w-4 h-4 fill-[#25D366]" />
              </div>
              <span className="font-mono text-xs font-bold text-[#25D366] uppercase tracking-wider">
                Instant WhatsApp Checkout
              </span>
            </div>

            <h3
              id="order-modal-title"
              className="font-heading font-extrabold text-xl sm:text-2xl text-on-surface"
            >
              Order Your NFC Hardware Kit
            </h3>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1 mb-6 leading-relaxed">
              Enter your business details below to generate a pre-configured WhatsApp order. No credit card or account creation needed.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Pricing Tier Dropdown */}
              <div>
                <label
                  htmlFor="plan-select"
                  className="block text-xs font-semibold text-on-surface mb-1.5 flex items-center justify-between"
                >
                  <span>Selected Pricing Tier</span>
                  <span className="text-[11px] text-outline font-normal">Change anytime</span>
                </label>
                <div className="relative">
                  <select
                    id="plan-select"
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value as PricingTier)}
                    className="w-full appearance-none px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container pr-10 cursor-pointer"
                  >
                    <option value="starter">Starter Pack (Rs. 2,999 One-time)</option>
                    <option value="pro">Premium Display (Rs. 6,999 One-time)</option>
                    <option value="automated">
                      Automated Engine (Rs. 4,999/month - Rs. 0 Hardware)
                    </option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-outline">
                    <Sparkles className="w-4 h-4 text-primary-container" />
                  </div>
                </div>
              </div>

              {/* Full Name & Business Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="full-name"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Full Name <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="full-name"
                      type="text"
                      required
                      placeholder="e.g. Faraz Ahmed"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.fullName ? "border-error" : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <User className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.fullName && (
                    <p className="text-[11px] text-error mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="business-name"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Business Name <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="business-name"
                      type="text"
                      required
                      placeholder="e.g. Artisan Cafe F-7"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.businessName ? "border-error" : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <Store className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.businessName && (
                    <p className="text-[11px] text-error mt-1">{errors.businessName}</p>
                  )}
                </div>
              </div>

              {/* City / Area & Phone Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="city-area"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    City / Area <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="city-area"
                      type="text"
                      required
                      placeholder="e.g. Islamabad, F-7"
                      value={cityArea}
                      onChange={(e) => setCityArea(e.target.value)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.cityArea ? "border-error" : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <MapPin className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.cityArea && (
                    <p className="text-[11px] text-error mt-1">{errors.cityArea}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone-number"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Phone Number (WhatsApp) <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="phone-number"
                      type="tel"
                      required
                      placeholder="e.g. 0333 7393471"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.phone ? "border-error" : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <Phone className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] text-error mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Google Maps / Business Link (Optional) */}
              <div>
                <label
                  htmlFor="maps-link"
                  className="block text-xs font-semibold text-on-surface mb-1.5 flex items-center justify-between"
                >
                  <span>Google Maps / Business Link</span>
                  <span className="text-[11px] text-outline font-normal">Optional</span>
                </label>
                <div className="relative">
                  <input
                    id="maps-link"
                    type="text"
                    placeholder="Paste maps link here or leave blank to share in WhatsApp"
                    value={googleMapsLink}
                    onChange={(e) => setGoogleMapsLink(e.target.value)}
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                      errors.googleMapsLink ? "border-error" : "border-outline-variant"
                    } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                  />
                  <LinkIcon className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                </div>
                {errors.googleMapsLink && (
                  <p className="text-[11px] text-error mt-1">{errors.googleMapsLink}</p>
                )}
              </div>

              {/* Quantity / Notes (Optional) */}
              <div>
                <label
                  htmlFor="order-notes"
                  className="block text-xs font-semibold text-on-surface mb-1.5 flex items-center justify-between"
                >
                  <span>Quantity / Special Notes</span>
                  <span className="text-[11px] text-outline font-mono">
                    {notes.length}/200
                  </span>
                </label>
                <div className="relative">
                  <textarea
                    id="order-notes"
                    rows={2}
                    maxLength={200}
                    placeholder="e.g. Need 2 stands for front reception and billing counter"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className={`w-full pl-9 pr-3.5 py-2 rounded-xl border ${
                      errors.notes ? "border-error" : "border-outline-variant"
                    } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                  />
                  <FileText className="w-4 h-4 text-outline absolute left-3 top-2.5 pointer-events-none" />
                </div>
                {errors.notes && (
                  <p className="text-[11px] text-error mt-1">{errors.notes}</p>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send Order via WhatsApp</span>
              </button>

              {/* Trust Badge */}
              <div className="pt-1 flex items-center justify-center gap-1.5 text-center text-[10px] text-outline font-mono">
                <ShieldCheck className="w-3.5 h-3.5 text-secondary" />
                <span>Zero spam • Direct WhatsApp order dispatch • 24h Pakistan Delivery</span>
              </div>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function OrderModal({ isOpen, initialPlan = "automated", onClose }: OrderModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <OrderModalDialog
          key={`${isOpen}-${initialPlan}`}
          initialPlan={initialPlan}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
