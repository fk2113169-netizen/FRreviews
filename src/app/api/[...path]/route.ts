import { NextResponse } from "next/server";

/** A plain 404 for addresses that don't exist, whatever the method. */
function notFound() {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export { notFound as GET, notFound as POST, notFound as PUT, notFound as PATCH, notFound as DELETE };
