import "server-only";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;

/** Undefined until DATABASE_URL is set. Never import this in browser code. */
export const sql = url ? neon(url) : undefined;
