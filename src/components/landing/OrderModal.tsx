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
  AlertCircle,
} from "lucide-react";
import {
  whatsAppOrderSchema,
  isValidPakistaniPhone,
  sanitizePakistaniPhone,
} from "@/lib/validations/schemas";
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

const HARDCODED_WHATSAPP_FALLBACK = "923337393471";

/**
 * Resolves the production WhatsApp recipient number in strictly 923XXXXXXXXX format.
 * Never undefined, even if .env.local is missing on Vercel deployment.
 */
function resolveWhatsAppNumber(): string {
  const envVal = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const raw = envVal && envVal.trim().length > 0 ? envVal : HARDCODED_WHATSAPP_FALLBACK;
  const clean = raw.replace(/[\s\-\(\)\.\+]/g, "").replace(/^00/, "");
  if (clean.startsWith("0")) {
    return "92" + clean.slice(1);
  }
  if (!clean.startsWith("92")) {
    return "92" + clean;
  }
  return clean;
}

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

function validateField(name: string, value: string, plan: PricingTier = "automated"): string {
  switch (name) {
    case "fullName": {
      const v = value.trim();
      if (!v) return "Full Name is required";
      if (v.length < 2) return "Full Name must be at least 2 characters";
      if (v.length > 60) return "Full Name cannot exceed 60 characters";
      return "";
    }
    case "businessName": {
      const v = value.trim();
      if (!v) return "Business Name is required";
      if (v.length < 2) return "Business Name must be at least 2 characters";
      if (v.length > 80) return "Business Name cannot exceed 80 characters";
      return "";
    }
    case "cityArea": {
      const v = value.trim();
      if (!v) return "City / Area is required";
      if (v.length < 2) return "City / Area must be at least 2 characters";
      if (v.length > 60) return "City / Area cannot exceed 60 characters";
      return "";
    }
    case "phone": {
      const v = value.trim();
      if (!v) return "Phone number is required";
      if (!isValidPakistaniPhone(v)) {
        return "Please enter a valid Pakistani mobile number (e.g. 0333 7393471 or +92 333 7393471)";
      }
      return "";
    }
    case "googleMapsLink": {
      const v = value.trim();
      if (plan === "automated") {
        if (!v) return "Google Maps Business Link is required for Automated Engine onboarding";
        if (v.length < 5) return "Please enter a valid Google Maps URL (e.g. https://maps.app.goo.gl/...)";
      }
      if (v.length > 300) return "Google Maps Link cannot exceed 300 characters";
      return "";
    }
    case "notes": {
      const v = value.trim();
      if (v.length > 200) return "Quantity / Notes cannot exceed 200 characters";
      return "";
    }
    default:
      return "";
  }
}

function OrderModalDialog({ initialPlan, onClose }: OrderModalDialogProps) {
  const [selectedPlan, setSelectedPlan] = useState<PricingTier>(() => normalizePlanId(initialPlan));
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [cityArea, setCityArea] = useState("");
  const [phone, setPhone] = useState("");
  const [googleMapsLink, setGoogleMapsLink] = useState("");
  const [notes, setNotes] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedAttempted, setSubmittedAttempted] = useState(false);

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

  function handlePlanChange(newPlan: PricingTier) {
    setSelectedPlan(newPlan);
    if (touched.googleMapsLink || submittedAttempted) {
      const err = validateField("googleMapsLink", googleMapsLink, newPlan);
      setErrors((prev) => ({ ...prev, googleMapsLink: err }));
    }
  }

  function handleFieldBlur(name: string, value: string) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, value, selectedPlan);
    setErrors((prev) => ({ ...prev, [name]: err }));
  }

  function handleFieldChange(name: string, value: string, setter: (v: string) => void) {
    setter(value);
    if (touched[name] || submittedAttempted) {
      const err = validateField(name, value, selectedPlan);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittedAttempted(true);
    setTouched({
      fullName: true,
      businessName: true,
      cityArea: true,
      phone: true,
      googleMapsLink: true,
      notes: true,
    });

    // 1. Run real-time inline validation across all inputs
    const fieldErrors: Record<string, string> = {
      fullName: validateField("fullName", fullName, selectedPlan),
      businessName: validateField("businessName", businessName, selectedPlan),
      cityArea: validateField("cityArea", cityArea, selectedPlan),
      phone: validateField("phone", phone, selectedPlan),
      googleMapsLink: validateField("googleMapsLink", googleMapsLink, selectedPlan),
      notes: validateField("notes", notes, selectedPlan),
    };

    setErrors(fieldErrors);

    const hasErrors = Object.values(fieldErrors).some((msg) => Boolean(msg));
    if (hasErrors) {
      return;
    }

    // 2. Strict Zod Validation & Sanitization
    const sanitizedData = {
      fullName: sanitizeText(fullName).replace(/[\r\n]+/g, " "),
      businessName: sanitizeText(businessName).replace(/[\r\n]+/g, " "),
      cityArea: sanitizeText(cityArea).replace(/[\r\n]+/g, " "),
      phone: sanitizePakistaniPhone(phone),
      googleMapsLink: sanitizeText(googleMapsLink).replace(/[\r\n]+/g, ""),
      notes: sanitizeText(notes),
      plan: selectedPlan,
    };

    const validation = whatsAppOrderSchema.safeParse(sanitizedData);
    if (!validation.success) {
      const zodErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] ? String(issue.path[0]) : "form";
        zodErrors[field] = issue.message;
      });
      setErrors((prev) => ({ ...prev, ...zodErrors }));
      return;
    }

    const validData = validation.data;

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

    const isSubscription = validData.plan === "automated";
    const headerTitle = isSubscription
      ? "*New Subscription & AI Onboarding - FRreviews* 🤖"
      : "*New Hardware Order - FRreviews* 🚀";

    const formattedMessage = [
      headerTitle,
      "--------------------------",
      `*Selected Plan:* ${tierAndPrice}`,
      `*Full Name:* ${validData.fullName}`,
      `*Business Name:* ${validData.businessName}`,
      `*City / Area:* ${validData.cityArea}`,
      `*Phone / WhatsApp:* ${phone.trim()}`,
      `*Google Maps Link:* ${mapsLinkText}`,
      validData.notes && validData.notes.trim().length > 0 ? `*Notes:* ${notesText}` : null,
      "--------------------------",
      isSubscription
        ? "Please confirm my Automated Engine subscription and initiate AI backend agent onboarding."
        : "Please confirm my order and share delivery / payment details.",
    ].filter(Boolean).join("\n");

    // 4. Resolve Production Fallback WhatsApp Number (strictly 923XXXXXXXXX)
    const targetWhatsAppNumber = resolveWhatsAppNumber();

    // 5. Construct URL using api.whatsapp.com for reliable universal deep-linking
    const encodedMessage = encodeURIComponent(formattedMessage);
    const waUrl = `https://api.whatsapp.com/send?phone=${targetWhatsAppNumber}&text=${encodedMessage}`;

    setSubmittedMessage(formattedMessage);
    setWaLink(waUrl);

    // 6. Bypass Mobile Popup Blockers (iOS Safari, Instagram, WhatsApp webviews)
    try {
      // Programmatically click a dynamic anchor tag synchronously
      const dynamicLink = document.createElement("a");
      dynamicLink.href = waUrl;
      dynamicLink.target = "_blank";
      dynamicLink.rel = "noopener noreferrer";
      document.body.appendChild(dynamicLink);
      dynamicLink.click();
      document.body.removeChild(dynamicLink);
    } catch {
      window.location.href = waUrl;
    }

    // Direct location fallback for webviews where popups are blocked
    setTimeout(() => {
      try {
        window.location.href = waUrl;
      } catch {
        // Fallback handled by manual button in modal
      }
    }, 200);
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
                Redirecting to WhatsApp...
              </h3>
              <p className="text-xs sm:text-sm text-on-surface-variant max-w-md mx-auto mt-1 leading-relaxed">
                We&apos;ve pre-filled your exact order specifications. If WhatsApp did not open automatically, tap the button below.
              </p>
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
                <span>Open WhatsApp App</span>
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

            {/* Message Preview Box */}
            <div className="bg-surface-container-low rounded-2xl p-4 text-left border border-outline-variant/30 max-h-44 overflow-y-auto mt-4">
              <div className="font-mono text-[11px] text-outline font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>WhatsApp Order Message</span>
                <span className="text-[#25D366]">Pre-filled</span>
              </div>
              <pre className="font-mono text-xs text-on-surface whitespace-pre-wrap leading-relaxed select-all">
                {submittedMessage}
              </pre>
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

            {errors.form && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errors.form}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                    onChange={(e) => handlePlanChange(e.target.value as PricingTier)}
                    className="w-full appearance-none px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container pr-10 cursor-pointer"
                  >
                    <option value="automated">
                      Automated Engine (Rs. 4,999/month - Free Rs. 6,999 Hardware Kit)
                    </option>
                    <option value="starter">Starter Pack (Rs. 2,999 One-time)</option>
                    <option value="pro">Premium Display (Rs. 6,999 One-time)</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-outline">
                    <Sparkles className="w-4 h-4 text-primary-container" />
                  </div>
                </div>

                {selectedPlan === "automated" && (
                  <div className="mt-2.5 p-3 rounded-xl bg-primary-container/10 border border-primary-container/20 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-primary-container shrink-0 mt-0.5" />
                    <div className="text-[11px] leading-relaxed text-on-surface">
                      <strong className="text-primary-container font-semibold">AI Automated Subscription:</strong>{" "}
                      Includes free Rs. 6,999 hardware kit + smart 1-3★ review shield + backend AI auto-responder.
                    </div>
                  </div>
                )}
              </div>

              {/* Full Name & Business Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="full-name"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="full-name"
                      type="text"
                      placeholder="e.g. Faraz Ahmed"
                      value={fullName}
                      onChange={(e) =>
                        handleFieldChange("fullName", e.target.value, setFullName)
                      }
                      onBlur={() => handleFieldBlur("fullName", fullName)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.fullName
                          ? "border-red-500 ring-1 ring-red-500"
                          : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <User className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.fullName && (
                    <p className="text-xs text-red-500 mt-1 font-medium">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="business-name"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Business Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="business-name"
                      type="text"
                      placeholder="e.g. Artisan Cafe F-7"
                      value={businessName}
                      onChange={(e) =>
                        handleFieldChange("businessName", e.target.value, setBusinessName)
                      }
                      onBlur={() => handleFieldBlur("businessName", businessName)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.businessName
                          ? "border-red-500 ring-1 ring-red-500"
                          : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <Store className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.businessName && (
                    <p className="text-xs text-red-500 mt-1 font-medium">{errors.businessName}</p>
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
                    City / Area <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="city-area"
                      type="text"
                      placeholder="e.g. Islamabad, F-7"
                      value={cityArea}
                      onChange={(e) =>
                        handleFieldChange("cityArea", e.target.value, setCityArea)
                      }
                      onBlur={() => handleFieldBlur("cityArea", cityArea)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.cityArea
                          ? "border-red-500 ring-1 ring-red-500"
                          : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <MapPin className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.cityArea && (
                    <p className="text-xs text-red-500 mt-1 font-medium">{errors.cityArea}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone-number"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Phone Number (WhatsApp) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="phone-number"
                      type="tel"
                      placeholder="e.g. 0333 7393471"
                      value={phone}
                      onChange={(e) =>
                        handleFieldChange("phone", e.target.value, setPhone)
                      }
                      onBlur={() => handleFieldBlur("phone", phone)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                        errors.phone
                          ? "border-red-500 ring-1 ring-red-500"
                          : "border-outline-variant"
                      } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                    />
                    <Phone className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {errors.phone && (
                    <p className="text-xs text-red-500 mt-1 font-medium">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Google Maps / Business Link */}
              <div>
                <label
                  htmlFor="maps-link"
                  className="block text-xs font-semibold text-on-surface mb-1.5 flex items-center justify-between"
                >
                  <span className="flex items-center gap-1">
                    <span>Google Maps Business Link</span>
                    {selectedPlan === "automated" ? (
                      <span className="text-red-500">*</span>
                    ) : (
                      <span className="text-[11px] text-outline font-normal">(Optional)</span>
                    )}
                  </span>
                  {selectedPlan === "automated" && (
                    <span className="text-[10px] font-mono font-bold text-primary-container bg-primary-container/10 px-2 py-0.5 rounded">
                      Required for AI Setup
                    </span>
                  )}
                </label>
                <div className="relative">
                  <input
                    id="maps-link"
                    type="text"
                    placeholder={
                      selectedPlan === "automated"
                        ? "Paste Google Maps profile link (e.g. https://maps.app.goo.gl/...)"
                        : "Paste maps link here or leave blank to share in WhatsApp"
                    }
                    value={googleMapsLink}
                    onChange={(e) =>
                      handleFieldChange("googleMapsLink", e.target.value, setGoogleMapsLink)
                    }
                    onBlur={() => handleFieldBlur("googleMapsLink", googleMapsLink)}
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border ${
                      errors.googleMapsLink
                        ? "border-red-500 ring-1 ring-red-500"
                        : "border-outline-variant"
                    } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                  />
                  <LinkIcon className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                </div>
                {errors.googleMapsLink ? (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.googleMapsLink}</p>
                ) : selectedPlan === "automated" ? (
                  <p className="text-[11px] text-outline mt-1 font-mono">
                    Used to train your backend AI review auto-responder &amp; sync your profile.
                  </p>
                ) : null}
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
                    onChange={(e) =>
                      handleFieldChange("notes", e.target.value, setNotes)
                    }
                    onBlur={() => handleFieldBlur("notes", notes)}
                    className={`w-full pl-9 pr-3.5 py-2 rounded-xl border ${
                      errors.notes
                        ? "border-red-500 ring-1 ring-red-500"
                        : "border-outline-variant"
                    } bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container`}
                  />
                  <FileText className="w-4 h-4 text-outline absolute left-3 top-2.5 pointer-events-none" />
                </div>
                {errors.notes && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{errors.notes}</p>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>
                  {selectedPlan === "automated"
                    ? "Start Automated Subscription via WhatsApp"
                    : "Send Order via WhatsApp"}
                </span>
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
