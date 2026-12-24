import { NextResponse } from "next/server";
import { isValidHolidaySlug, slugifyHolidayName } from "@/lib/christmas-types";
import { getHolidayCardsCollection } from "@/lib/christmas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestUrl = new URL(request.url);
  const host = request.headers.get("host") || requestUrl.host;
  if (
    process.env.NODE_ENV !== "production" ||
    /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) ||
    host.endsWith(".local")
  ) {
    return NextResponse.json({ ok: true, ignored: "development" }, { status: 202 });
  }

  const userAgent = request.headers.get("user-agent") || "";
  if (
    /(bot|crawler|spider|headless|preview|facebookexternalhit|twitterbot|slackbot|discordbot|whatsapp|telegrambot|imessage|linkedinbot)/i.test(
      userAgent
    )
  ) {
    return NextResponse.json({ ok: true, ignored: "automated-client" }, { status: 202 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false }, { status: 400 });

  const slug = slugifyHolidayName(String(body.slug ?? ""));
  const event = body.event;
  if (!isValidHolidaySlug(slug) || (event !== "open" && event !== "unwrap")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const collection = await getHolidayCardsCollection();
    const now = new Date();
    if (event === "open") {
      await collection.updateOne({ slug, status: "ACTIVE" }, [
        {
          $set: {
            openCount: { $add: [{ $ifNull: ["$openCount", 0] }, 1] },
            lastOpenedAt: now,
            firstOpenedAt: { $ifNull: ["$firstOpenedAt", now] },
          },
        },
      ]);
    } else {
      await collection.updateOne({ slug, status: "ACTIVE" }, [
        {
          $set: {
            unwrapCount: { $add: [{ $ifNull: ["$unwrapCount", 0] }, 1] },
            lastOpenedAt: now,
            firstUnwrappedAt: { $ifNull: ["$firstUnwrappedAt", now] },
          },
        },
      ]);
    }
    return NextResponse.json({ ok: true }, { status: 202, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
