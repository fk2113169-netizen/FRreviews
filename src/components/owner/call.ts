/** Sends one owner action. Returns the answer, or a message that is safe to show. */
export async function callOwner(body: object): Promise<{ error?: string; link?: string }> {
  try {
    const res = await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const answer = await res.json();
    return res.ok ? answer : { error: answer.error ?? "Something went wrong. Please try again." };
  } catch {
    return { error: "Couldn’t connect. Check your internet and try again." };
  }
}
