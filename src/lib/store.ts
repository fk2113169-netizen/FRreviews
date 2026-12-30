import "server-only";
import { sql } from "@/lib/db";
import type { ChannelType, ReviewRequest, StandCode, Workspace } from "@/types";

// Every function throws when the database can't answer. Callers must show an
// error then, and never act as if something was found or saved.

function db() {
  if (!sql) throw new Error("DATABASE_URL is not set");
  return sql;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Looks a code up as a permanent stand first, then as a personal link. */
export async function findByCode(
  code: string
): Promise<{ workspace: Workspace; stand?: StandCode; request?: ReviewRequest } | undefined> {
  const [row] = await db()`
    SELECT to_jsonb(w) AS workspace, to_jsonb(s) AS stand, NULL::jsonb AS request
    FROM stands s JOIN workspaces w ON w.id = s.workspace_id
    WHERE s.code = ${code.toLowerCase()} AND s.active
    UNION ALL
    SELECT to_jsonb(w), NULL::jsonb, to_jsonb(r)
    FROM review_requests r JOIN workspaces w ON w.id = r.workspace_id
    WHERE r.short_code = ${code.toLowerCase()}
    LIMIT 1`;
  if (!row) return undefined;
  return {
    workspace: row.workspace,
    stand: row.stand ?? undefined,
    request: row.request ?? undefined,
  };
}

export async function getWorkspace(idOrSlug: string): Promise<Workspace | undefined> {
  const [row] = UUID.test(idOrSlug)
    ? await db()`SELECT * FROM workspaces WHERE id = ${idOrSlug}`
    : await db()`SELECT * FROM workspaces WHERE slug = ${idOrSlug}`;
  return row as Workspace | undefined;
}

/** Counts a tap through to Google. */
export async function recordGoogleTap(found: { stand?: StandCode; request?: ReviewRequest }) {
  if (found.stand) {
    await db()`UPDATE stands SET google_taps = google_taps + 1 WHERE id = ${found.stand.id}`;
  } else if (found.request) {
    await db()`
      UPDATE review_requests
      SET status = 'REDIRECTED_PUBLIC', clicked_at = COALESCE(clicked_at, now()), completed_at = now()
      WHERE id = ${found.request.id}`;
  }
}

interface NewMessage {
  workspaceId: string;
  standId?: string;
  requestId?: string;
  customerName: string;
  customerContact: string;
  rating: number;
  message: string;
}

/** Saves the message, and marks the personal link as used, in one step. */
export async function savePrivateMessage(input: NewMessage): Promise<void> {
  const q = db();
  await q.transaction([
    q`INSERT INTO private_feedback
        (workspace_id, stand_id, request_id, customer_name, customer_contact, rating, message)
      VALUES (${input.workspaceId}, ${input.standId ?? null}, ${input.requestId ?? null},
        ${input.customerName}, ${input.customerContact}, ${input.rating}, ${input.message})`,
    q`UPDATE review_requests
      SET status = 'INTERCEPTED_PRIVATE', rating_selected = ${input.rating}, completed_at = now()
      WHERE id = ${input.requestId ?? null}`,
  ]);
}

interface NewRequest {
  workspaceId: string;
  customerName: string;
  customerContact: string;
  channel: ChannelType;
  shortCode: string;
  metadata?: Record<string, unknown>;
}

export async function createReviewRequest(input: NewRequest): Promise<ReviewRequest> {
  const [row] = await db()`
    INSERT INTO review_requests
      (workspace_id, customer_name, customer_contact, channel, short_code, metadata)
    VALUES (${input.workspaceId}, ${input.customerName}, ${input.customerContact},
      ${input.channel}, ${input.shortCode}, ${JSON.stringify(input.metadata ?? {})}::jsonb)
    RETURNING *`;
  return row as ReviewRequest;
}

export async function logWebhook(input: {
  workspaceId: string;
  source: string;
  eventType: string;
  payload: unknown;
}): Promise<string> {
  const [row] = await db()`
    INSERT INTO webhook_logs (workspace_id, source, event_type, payload)
    VALUES (${input.workspaceId}, ${input.source}, ${input.eventType}, ${JSON.stringify(input.payload)}::jsonb)
    RETURNING id`;
  return row.id;
}
