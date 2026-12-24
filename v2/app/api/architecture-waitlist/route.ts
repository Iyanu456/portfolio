import { NextResponse } from "next/server";
import { getCollection } from "@/lib/mongodb";
import { emailShell, escapeHtml, notifyOwner } from "@/lib/email";

export const runtime = "nodejs";

const validEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const clean = (value: unknown, max: number) => String(value ?? "").trim().replace(/[<>\u0000-\u001f]/g, "").slice(0, max);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  // Quietly ignore honeypot bot submissions.
  if (String(body.website || "").trim()) {
    return NextResponse.json({ ok: true, message: "You're on the early-access list." });
  }

  const name = clean(body.name, 80);
  const email = clean(body.email, 254).toLowerCase();

  if (!validEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const waitlist = await getCollection("architecture_waitlist");
    await waitlist.createIndex({ normalizedEmail: 1 }, { unique: true }).catch(() => undefined);

    const existing = await waitlist.findOne({ normalizedEmail: email });
    const now = new Date();
    await waitlist.updateOne(
      { normalizedEmail: email },
      {
        $set: { email, name, normalizedEmail: email, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    if (!existing) {
      void notifyOwner(
        "Architecture portfolio waitlist signup",
        emailShell(
          `<h1 style="font-size:22px">New architecture waitlist signup</h1><p style="line-height:1.7;color:#555">${escapeHtml(name || "A visitor")} (${escapeHtml(email)}) asked to be notified when the architecture portfolio launches.</p>`
        ),
        `${name || "A visitor"} (${email}) joined the architecture portfolio waitlist.`
      ).catch(() => undefined);
    }

    return NextResponse.json({
      ok: true,
      message: existing
        ? "You're already on the early-access list. We'll notify you as soon as it's live."
        : "You're on the list! We'll send you early access when the architecture portfolio opens.",
    });
  } catch (error) {
    console.error("[architecture-waitlist] Failed to save signup:", error);
    return NextResponse.json(
      { error: "Waitlist signups are temporarily unavailable. Please try again shortly." },
      { status: 503 }
    );
  }
}
