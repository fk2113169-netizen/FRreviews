/** Sends one action. Returns an error that is safe to show, or nothing when it worked. */
export async function callAdmin(body: object): Promise<string | undefined> {
  try {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.ok ? undefined : ((await res.json()).error ?? "Something went wrong. Please try again.");
  } catch {
    return "Couldn’t connect. Check your internet and try again.";
  }
}
