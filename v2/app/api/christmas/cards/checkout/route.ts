import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST() {
  return NextResponse.json(
    { error: "HD card downloads are temporarily unavailable. The free card download is still available." },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
