import { NextResponse } from "next/server";
import { cleanupExpiredChristmasCardDrafts, createChristmasCardDraft, getChristmasCardDrafts, updateChristmasCardDraft } from "@/lib/christmas-card-maker";

export const runtime = "nodejs";
const clean = (value: unknown, max: number) => String(value ?? "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, max);
const isCloudinaryUrl = (value: string) => /^https:\/\/res\.cloudinary\.com\/[a-zA-Z0-9_-]+\/image\/upload\/(?:v\d+\/)?iyanu-publication\/christmas-card-uploads\/[a-f0-9-]{36}\.(?:jpe?g|png|webp)$/i.test(value);
function cardInput(body: Record<string, unknown>) {
  const recipient = clean(body.recipient, 48);
  const message = clean(body.message, 240);
  const sender = clean(body.sender, 48);
  const rawPhoto = String(body.photoUrl || "");
  const photoUrl = isCloudinaryUrl(rawPhoto) ? rawPhoto : "";
  const photoUrls = Array.isArray(body.photoUrls) ? body.photoUrls.map(String).filter(isCloudinaryUrl).slice(-12) : [];
  if (photoUrl) photoUrls.push(photoUrl);
  if (!recipient || !message || !sender) throw new Error("Add the recipient, greeting, and sender before checkout.");
  return { recipient, message, sender, photoUrl, photoUrls: [...new Set(photoUrls)] };
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  try {
    const draft = await createChristmasCardDraft(cardInput(body));
    return NextResponse.json({ id: draft.id, expiresAt: draft.expiresAt.toISOString() }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save this card. Please try again.";
    return NextResponse.json({ error: message }, { status: message.startsWith("Add the recipient") ? 400 : 503 });
  }
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => ({}));
  const id = String(body.id || "");
  if (!/^[a-f0-9-]{36}$/i.test(id)) return NextResponse.json({ error: "A valid card session is required." }, { status: 400 });
  try {
    const draft = await updateChristmasCardDraft(id, cardInput(body));
    if (!draft) return NextResponse.json({ error: "This card session expired. Please create your card again." }, { status: 404 });
    return NextResponse.json({ id: draft.id, expiresAt: draft.expiresAt.toISOString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update this card.";
    return NextResponse.json({ error: message }, { status: message.startsWith("Add the recipient") ? 400 : 503 });
  }
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[a-f0-9-]{36}$/i.test(id)) return NextResponse.json({ error: "A valid card session is required." }, { status: 400 });
  try {
    await cleanupExpiredChristmasCardDrafts();
    const draft = await (await getChristmasCardDrafts()).findOne({ id });
    if (!draft || draft.expiresAt.getTime() <= Date.now()) return NextResponse.json({ error: "This card session expired. Please create your card again." }, { status: 404 });
    return NextResponse.json({ id: draft.id, recipient: draft.recipient, message: draft.message, sender: draft.sender, photoUrl: draft.photoUrl, photoUrls: draft.photoUrls || [] });
  } catch {
    return NextResponse.json({ error: "Could not restore this card." }, { status: 503 });
  }
}
