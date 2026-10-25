import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const UpdateWorkspaceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).optional(),
  google_place_id: z.string().optional(),
  google_review_url: z.string().optional(),
  fallback_phone: z.string().optional(),
  owner_email: z.string().email().optional(),
  settings: z
    .object({
      auto_reply_enabled: z.boolean().optional(),
      reply_tone: z.enum(["executive", "warm", "deescalation"]).optional(),
      threshold_stars_public: z.number().min(1).max(5).optional(),
      sms_sender_name: z.string().optional(),
      whatsapp_enabled: z.boolean().optional(),
      sandbox_mode: z.boolean().optional(),
      custom_prompt_instructions: z.string().optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = UpdateWorkspaceSchema.parse(body);

    const existing = await store.getWorkspaceById(validated.id);
    if (!existing) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    const updated = await store.updateWorkspace(validated.id, {
      name: validated.name || existing.name,
      google_place_id: validated.google_place_id ?? existing.google_place_id,
      google_review_url: validated.google_review_url ?? existing.google_review_url,
      fallback_phone: validated.fallback_phone ?? existing.fallback_phone,
      owner_email: validated.owner_email ?? existing.owner_email,
      settings: {
        ...existing.settings,
        ...(validated.settings || {}),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Workspace settings updated successfully",
      workspace: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update workspace" },
      { status: 500 }
    );
  }
}
