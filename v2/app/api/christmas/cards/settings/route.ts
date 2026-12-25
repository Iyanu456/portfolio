import { NextResponse } from "next/server";
import { getCardMakerSettings } from "@/lib/christmas-card-maker";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await getCardMakerSettings(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Card settings are temporarily unavailable." }, { status: 503 });
  }
}
