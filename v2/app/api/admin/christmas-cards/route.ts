import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getCardMakerSettings, updateCardMakerSettings } from "@/lib/christmas-card-maker";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await getCardMakerSettings(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load card settings." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  try {
    return NextResponse.json(await updateCardMakerSettings(body));
  } catch {
    return NextResponse.json({ error: "Could not save card settings." }, { status: 503 });
  }
}
