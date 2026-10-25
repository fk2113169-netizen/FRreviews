import { ReplyTone } from "@/types";

interface SynthesizerInput {
  authorName: string;
  rating: number;
  reviewText: string;
  businessName: string;
  tone: ReplyTone;
  customInstructions?: string;
}

export async function synthesizeReviewReply(
  input: SynthesizerInput
): Promise<string> {
  const { authorName, rating, reviewText, businessName, tone, customInstructions } =
    input;

  // Check if Gemini or OpenAI API keys exist
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const openAiApiKey = process.env.OPENAI_API_KEY;

  if (geminiApiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are the executive reputation manager for "${businessName}". 
Generate a professional, human-crafted reply to a Google review.

Review Details:
- Customer Name: ${authorName}
- Star Rating: ${rating} / 5
- Review Text: "${reviewText}"
- Tone Required: ${tone.toUpperCase()} (${
                      tone === "executive"
                        ? "Concise, authoritative, respectful, highly polished"
                        : tone === "warm"
                        ? "Empathetic, local, friendly, personalized"
                        : "De-escalating, accountability-focused, calm, problem-solving"
                    })
${customInstructions ? `- Special Instructions: ${customInstructions}` : ""}

Rules:
1. Do not use generic corporate clichés like "we appreciate your business".
2. Address the customer respectfully by first name.
3. Keep the response between 2 to 4 sentences.
4. If positive (4-5 stars), reinforce the specific praise.
5. If negative or constructive (1-3 stars), offer direct resolution without being defensive.
6. Return only the final reply text.`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const candidate =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (candidate) return candidate;
      }
    } catch {
      // Fall through to deterministic synthesizer
    }
  }

  if (openAiApiKey) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiApiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are the executive reputation manager for "${businessName}". Craft a 2-3 sentence human-grade response in ${tone} tone.`,
            },
            {
              role: "user",
              content: `Customer: ${authorName}\nRating: ${rating}/5\nReview: "${reviewText}"\n${
                customInstructions ? `Custom Notes: ${customInstructions}` : ""
              }`,
            },
          ],
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content?.trim();
        if (content) return content;
      }
    } catch {
      // Fall through to deterministic synthesizer
    }
  }

  // Bespoke Deterministic Fallback Synthesizer
  const firstName = authorName.split(" ")[0] || "there";
  const hasSpecificKeyword = (keywords: string[]) =>
    keywords.some((kw) => reviewText.toLowerCase().includes(kw.toLowerCase()));

  // 1. De-escalation Tone or Low Ratings (1-3 stars)
  if (tone === "deescalation" || rating <= 3) {
    if (hasSpecificKeyword(["wait", "time", "delay", "late"])) {
      return `${firstName}, thank you for your frank assessment. Punctuality is a non-negotiable standard at ${businessName}, and waiting beyond your scheduled time is unacceptable. I have notified our operations director directly, and we would welcome the opportunity to discuss this with you directly to make things right.`;
    }
    if (hasSpecificKeyword(["billing", "charge", "price", "insurance", "cost"])) {
      return `${firstName}, thank you for bringing this billing transparency issue to our attention. Financial clarity is just as vital as clinical excellence at ${businessName}. Please contact our administrative desk at your earliest convenience so we can review your account and rectify any discrepancy immediately.`;
    }
    return `${firstName}, we hold ourselves to the highest standard at ${businessName}, and it is clear we fell short of your expectations during your recent experience. We take full accountability. Please reach out to our management office directly so we can hear more and resolve this with you personally.`;
  }

  // 2. Warm & Local Tone
  if (tone === "warm") {
    if (hasSpecificKeyword(["whitening", "smile", "clean", "hygienist", "laser"])) {
      return `Dear ${firstName}, seeing this put the biggest smile on our faces! Our entire team is so thrilled that you had such a gentle and radiant experience at ${businessName}. We can't wait to welcome you back for your next visit!`;
    }
    if (hasSpecificKeyword(["anxiety", "nervous", "comfortable", "gentle", "fear"])) {
      return `${firstName}, your words mean the world to us! Eliminating anxiety and ensuring you felt completely relaxed and cared for is why we do what we do. Thank you for placing your trust in our team at ${businessName}.`;
    }
    return `Hello ${firstName}, thank you so much for the glowing review and kind recommendation! Our team takes immense pride in delivering thoughtful, personalized care to our community. We look forward to seeing you again soon!`;
  }

  // 3. Executive & Concise Tone (Default)
  if (hasSpecificKeyword(["technology", "scan", "crown", "implant", "precision"])) {
    return `${firstName}, thank you for your review. Precision diagnostics and advanced clinical execution are the cornerstones of our practice at ${businessName}. It is our privilege to care for your long-term health.`;
  }
  if (hasSpecificKeyword(["staff", "team", "doctor", "front desk", "nurse"])) {
    return `${firstName}, thank you for recognizing our clinical and administrative team. Delivering seamless, meticulous patient care is our daily priority at ${businessName}. We appreciate your trust.`;
  }

  return `${firstName}, thank you for taking the time to share your review. Our team at ${businessName} remains dedicated to uncompromising quality and attentive service. We value your patronage and look forward to your next visit.`;
}
