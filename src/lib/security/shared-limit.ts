import "server-only";
import { createHash } from "crypto";
import { sql } from "@/lib/db";

/**
 * Counts in the database, so the limit holds however many servers are running.
 * Returns true while the caller is within the limit.
 */
export async function withinLimit(key: string, limit: number, minutes: number): Promise<boolean> {
  if (!sql) return true;
  const hashed = createHash("sha256").update(key).digest("hex");
  const [[row]] = await sql.transaction([
    sql`INSERT INTO rate_limits (key, count, reset_at)
      VALUES (${hashed}, 1, now() + make_interval(mins => ${minutes}))
      ON CONFLICT (key) DO UPDATE SET
        count = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.count + 1 END,
        reset_at = CASE WHEN rate_limits.reset_at < now() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
      RETURNING count`,
    sql`DELETE FROM rate_limits WHERE reset_at < now() - interval '1 day'`,
  ]);
  return row.count <= limit;
}
