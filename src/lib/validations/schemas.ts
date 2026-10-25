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
