import { NextResponse } from "next/server";
import { orderSchema } from "@/lib/validations/schemas";
import { sanitizeObject } from "@/lib/security/sanitizer";

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();

    // 1. Validate payload with Zod
    const parseResult = orderSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // 2. Sanitize all string fields against XSS
    const sanitizedData = sanitizeObject(parseResult.data);

    // 3. Process order dispatch / log order
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    return NextResponse.json({
      success: true,
      orderId,
      message:
        "Thank you! Your hardware kit order has been registered. Our dispatch team in Islamabad will contact you on WhatsApp to confirm delivery details.",
      data: {
        orderId,
        businessName: sanitizedData.businessName,
        plan: sanitizedData.plan,
        city: sanitizedData.city,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload. Expected JSON body." },
      { status: 400 }
    );
  }
}
