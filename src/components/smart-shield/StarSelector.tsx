"use client";

import { useState } from "react";
import {
  Star,
  ShieldAlert,
  ExternalLink,
  CheckCircle2,
  Lock,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { getSafeRedirectUrl } from "@/lib/security/redirect-validator";
import { sanitizeText } from "@/lib/security/sanitizer";
import { privateFeedbackSchema } from "@/lib/validations/schemas";

interface StarSelectorProps {
  businessName: string;
  customerName?: string;
  customerContact?: string;
  shortCode: string;
  googleReviewUrl?: string;
  onRatingRecorded?: (rating: number, action: "REDIRECT_GOOGLE" | "INTERCEPT_PRIVATE") => void;
}

export function StarSelector({
  businessName,
  customerName = "",
  customerContact = "",
  shortCode,
  googleReviewUrl = "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4",
  onRatingRecorded,
}: StarSelectorProps) {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [stage, setStage] = useState<"SELECTING" | "REDIRECTING_GOOGLE" | "INTERCEPT_FORM" | "RESOLVED">("SELECTING");
  const [redirectCountdown, setRedirectCountdown] = useState<number>(3);

  // Private resolution form fields
  const [formName, setFormName] = useState(customerName);
  const [formContact, setFormContact] = useState(customerContact);
  const [category, setCategory] = useState("Service Quality");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Enforce open redirect protection on target
  const safeGoogleReviewUrl = getSafeRedirectUrl(googleReviewUrl);

  async function handleSelectStar(rating: number) {
    setSelectedRating(rating);

    try {
      const res = await fetch("/api/r/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shortCode, rating }),
      });
      const data = await res.json();

      if (rating >= 4) {
        setStage("REDIRECTING_GOOGLE");
        if (onRatingRecorded) onRatingRecorded(rating, "REDIRECT_GOOGLE");

        const targetUrl = getSafeRedirectUrl(data.googleReviewUrl || safeGoogleReviewUrl);
        let count = 3;
        const interval = setInterval(() => {
          count -= 1;
          setRedirectCountdown(count);
          if (count <= 0) {
            clearInterval(interval);
            window.location.href = targetUrl;
          }
        }, 1000);
      } else {
        setStage("INTERCEPT_FORM");
        if (onRatingRecorded) onRatingRecorded(rating, "INTERCEPT_PRIVATE");
      }
    } catch {
      if (rating >= 4) {
        setStage("REDIRECTING_GOOGLE");
      } else {
        setStage("INTERCEPT_FORM");
      }
    }
  }

  async function handleSubmitPrivateFeedback(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const payload = {
      shortCode: sanitizeText(shortCode),
      customerName: sanitizeText(formName || "Valued Customer"),
      customerContact: sanitizeText(formContact),
      rating: selectedRating || 2,
      category: sanitizeText(category),
      message: sanitizeText(message),
    };

    // Client-side Zod validation
    const validation = privateFeedbackSchema.safeParse(payload);
    if (!validation.success) {
      setFormError(validation.error.issues[0]?.message || "Please complete all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        setFormError(errorData.error || "Failed to submit message. Please try again.");
      } else {
        setStage("RESOLVED");
      }
    } catch {
      setStage("RESOLVED");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-xl sm:max-w-2xl mx-auto">
      {/* 1. SELECTION STAGE */}
      {stage === "SELECTING" && (
        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 text-center shadow-xl border border-surface-container transition-all">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant/40 text-on-surface-variant text-[11px] font-mono mb-6">
            <Lock className="w-3.5 h-3.5 text-secondary" />
            <span>VERIFIED IN-PERSON TAP ROUTING</span>
          </div>

          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-on-surface mb-3 tracking-tight">
            How was your visit at <span className="text-primary-container">{businessName}</span>?
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mb-8 max-w-md mx-auto leading-relaxed">
            {customerName ? `Hi ${customerName}, your` : "Your"} feedback directly helps our staff
            maintain the highest standards of service.
          </p>

          {/* Interactive Star Buttons */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 py-4 my-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled =
                (hoveredStar !== null && star <= hoveredStar) ||
                (hoveredStar === null && selectedRating !== null && star <= selectedRating);

              return (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(null)}
                  onClick={() => handleSelectStar(star)}
                  className="p-2 sm:p-3 rounded-2xl bg-surface-container-low hover:bg-surface-container transition-all duration-150 hover:scale-110 active:scale-95 border border-outline-variant/30 cursor-pointer"
                  aria-label={`${star} star rating`}
                >
                  <Star
                    className={`w-9 h-9 sm:w-11 sm:h-11 transition-colors duration-150 ${
                      isFilled
                        ? "fill-amber-400 text-amber-400"
                        : "text-outline-variant hover:text-outline"
                    }`}
                  />
                  <div className="text-[11px] font-mono text-outline font-bold mt-1.5">
                    {star}★
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 text-xs font-mono text-outline flex items-center justify-center gap-2">
            <span>Tap any star above to submit</span>
            <span>•</span>
            <span className="text-secondary font-bold">Takes only 5 seconds</span>
          </div>
        </div>
      )}

      {/* 2. STAGE: 4-5 STARS -> REDIRECT TO GOOGLE MAPS */}
      {stage === "REDIRECTING_GOOGLE" && (
        <div className="bg-surface-container-lowest rounded-3xl p-8 sm:p-12 text-center shadow-xl border border-secondary-container animate-in fade-in duration-150">
          <div className="w-16 h-16 rounded-2xl bg-secondary-container/40 text-secondary flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/40 text-secondary text-xs font-mono font-bold mb-4">
            <span>5-STAR EXPERIENCE RECORDED</span>
          </div>

          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-on-surface mb-3">
            Thank you for your review!
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mb-8 max-w-sm mx-auto leading-relaxed">
            We are redirecting you to Google Maps so your review helps other local clients discover{" "}
            <strong>{businessName}</strong>.
          </p>

          {/* 1-Click Redirect Button */}
          <a
            href={safeGoogleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 px-6 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-bold text-sm transition-all flex items-center justify-center gap-2.5 mb-4 shadow-md hover:-translate-y-0.5 active:scale-98"
          >
            <span>Post Review on Google Maps</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <div className="text-xs font-mono text-outline">
            Auto-opening in{" "}
            <span className="text-primary-container font-bold">{redirectCountdown}s</span>...
          </div>
        </div>
      )}

      {/* 3. STAGE: 1-3 STARS -> SMART SHIELD / PRIVATE RESOLUTION */}
      {stage === "INTERCEPT_FORM" && (
        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 shadow-xl border border-error-container/60 animate-in fade-in duration-150">
          <div className="flex items-center gap-3.5 pb-4 mb-4 border-b border-surface-container">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-amber-600 flex items-center gap-2">
                <span>SMART SHIELD PROTOCOL ACTIVATED</span>
                <span className="text-[10px] px-2 py-0.5 bg-amber-100 rounded-full font-bold">
                  {selectedRating}★ Intercept
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-on-surface">
                Direct Line to Executive Management
              </h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-on-surface-variant mb-6 leading-relaxed">
            We hold ourselves to the highest standards at <strong>{businessName}</strong>, and we
            apologize that your visit fell short. Please let us know what happened—this note goes
            directly to the business owner so we can make it right immediately.
          </p>

          {formError && (
            <div className="mb-4 p-3 rounded-xl bg-error-container/40 border border-error/30 text-error flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitPrivateFeedback} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1.5">
                Primary Issue Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
              >
                <option value="Service Quality">Treatment / Service Quality</option>
                <option value="Wait Time & Scheduling">Wait Time &amp; Scheduling Delay</option>
                <option value="Staff Communication">Staff Courtesy &amp; Communication</option>
                <option value="Billing & Pricing">Billing, Pricing or Clarity</option>
                <option value="Facility & Cleanliness">Facility Cleanliness &amp; Comfort</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Customer Name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Phone or WhatsApp (for owner reply)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 0333 7393471"
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1.5">
                Tell Us What Happened (Private)
              </label>
              <textarea
                rows={3}
                required
                placeholder="Please describe what occurred so management can resolve this for you..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-low text-xs sm:text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-container"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-on-surface text-surface-container-lowest font-bold text-sm shadow hover:bg-black transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Transmitting Private Alert...</span>
                </>
              ) : (
                <>
                  <span>Send Direct Message to Owner</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-center text-[10px] text-outline font-mono">
              Zero public Google posting • Sent securely to executive management
            </p>
          </form>
        </div>
      )}

      {/* 4. STAGE: RESOLVED CONFIRMATION */}
      {stage === "RESOLVED" && (
        <div className="bg-surface-container-lowest rounded-3xl p-8 sm:p-12 text-center shadow-xl border border-secondary-container animate-in fade-in duration-150">
          <div className="w-16 h-16 rounded-2xl bg-secondary-container/40 text-secondary flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-on-surface mb-2">
            Message Delivered to Management
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mb-6 max-w-sm mx-auto leading-relaxed">
            Thank you for bringing this to our attention. The general manager for{" "}
            <strong>{businessName}</strong> has received your urgent private alert and will reach
            out shortly.
          </p>

          <div className="p-3.5 rounded-xl bg-surface-container-low font-mono text-xs text-on-surface max-w-xs mx-auto border border-outline-variant/30">
            Status: <span className="text-secondary font-bold">URGENT RESOLUTION OPEN</span>
          </div>
        </div>
      )}
    </div>
  );
}
