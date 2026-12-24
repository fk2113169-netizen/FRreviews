import { z } from "zod";

/**
 * Schema for Private Resolution Feedback (1-3 star deflection flow)
 */
export const privateFeedbackSchema = z.object({
  shortCode: z
    .string()
    .min(1, "Request code is required")
    .max(50, "Invalid code length")
    .regex(/^[a-zA-Z0-9_-]+$/, "Code contains invalid characters"),
  customerName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be under 100 characters"),
  customerContact: z
    .string()
    .trim()
    .min(3, "Contact phone or email is required")
    .max(100, "Contact must be under 100 characters"),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(100, "Category too long"),
  message: z
    .string()
    .trim()
    .min(5, "Please provide at least 5 characters of feedback")
    .max(2000, "Feedback must be under 2000 characters"),
});

export type PrivateFeedbackInput = z.infer<typeof privateFeedbackSchema>;

/**
 * Schema for Hardware Order & Free Trial Submissions
 */
export const orderSchema = z.object({
  plan: z.enum(["starter", "pro", "automated_monthly", "automated_annual"], {
    message: "Invalid plan selected",
  }),
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name is too long"),
  contactName: z
    .string()
    .trim()
    .min(2, "Contact name must be at least 2 characters")
    .max(100, "Contact name is too long"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 digits")
    .max(25, "Phone number too long"),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .max(100, "Email address too long"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(50, "City name too long"),
  address: z
    .string()
    .trim()
    .min(5, "Delivery address must be at least 5 characters")
    .max(250, "Address is too long"),
  notes: z.string().trim().max(500).optional(),
});

export type OrderInput = z.infer<typeof orderSchema>;

/**
 * Relaxed Pakistani Mobile Number Regular Expression & Validation
 * Accepts any valid 10-to-13 digit Pakistani mobile number.
 * Formats: 03001234567, 0300-1234567, +92 300 1234567, 923001234567, 3001234567
 */
export const PAKISTAN_MOBILE_REGEX = /^(920?|0)?3\d{9}$/;

export function sanitizePakistaniPhone(raw: string): string {
  return raw.replace(/[\s\-\(\)\.\+]/g, "").replace(/^00/, "");
}

export function isValidPakistaniPhone(raw: string): boolean {
  const cleaned = sanitizePakistaniPhone(raw);
  if (!cleaned) return false;
  return (
    PAKISTAN_MOBILE_REGEX.test(cleaned) ||
    (/^\d{10,13}$/.test(cleaned) && (cleaned.includes("3") || cleaned.startsWith("0") || cleaned.startsWith("92")))
  );
}

/**
 * Schema for Serverless Zero-Database WhatsApp Order Checkout Flow
 */
export const whatsAppOrderSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full Name must be at least 2 characters")
      .max(60, "Full Name cannot exceed 60 characters"),
    businessName: z
      .string()
      .trim()
      .min(2, "Business Name must be at least 2 characters")
      .max(80, "Business Name cannot exceed 80 characters"),
    cityArea: z
      .string()
      .trim()
      .min(2, "City / Area is required")
      .max(60, "City / Area cannot exceed 60 characters"),
    phone: z
      .string()
      .trim()
      .min(1, "Phone / WhatsApp number is required")
      .refine((val) => isValidPakistaniPhone(val), {
        message: "Please enter a valid Pakistani mobile number (e.g. 0333 7393471 or +92 333 7393471)",
      }),
    googleMapsLink: z
      .string()
      .trim()
      .max(300, "Google Maps Link cannot exceed 300 characters")
      .optional()
      .or(z.literal("")),
    notes: z
      .string()
      .trim()
      .max(200, "Quantity / Notes cannot exceed 200 characters")
      .optional()
      .or(z.literal("")),
    plan: z.enum(["starter", "pro", "automated"], {
      message: "Please select a valid pricing tier",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.plan === "automated") {
      const link = data.googleMapsLink?.trim() || "";
      if (link.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["googleMapsLink"],
          message: "Google Maps Business Link is required for Automated Engine onboarding",
        });
      }
    }
  });

export type WhatsAppOrderInput = z.infer<typeof whatsAppOrderSchema>;

/**
 * Schema for Tap Tracking Payload
 */
export const trackTapSchema = z.object({
  shortCode: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid code"),
  rating: z.number().int().min(1).max(5).optional(),
});

export type TrackTapInput = z.infer<typeof trackTapSchema>;

/**
 * Schema for NFC Route parameter
 */
export const nfcCodeParamSchema = z.object({
  code: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid route identifier"),
});
