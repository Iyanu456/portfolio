import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { isValidHolidaySlug, RESERVED_HOLIDAY_SLUGS } from "@/lib/christmas-types";
import {
  getHolidayCardsCollection,
  getHolidaySettings,
  normalizeHolidayCardInput,
  serializeHolidayCard,
  type HolidayCardRecord,
} from "@/lib/christmas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const collection = await getHolidayCardsCollection();
    const [records, settings] = await Promise.all([
      collection.find({}).sort({ updatedAt: -1 }).toArray(),
      getHolidaySettings(),
    ]);
    const cards = records.map(serializeHolidayCard);
    const stats = {
      total: cards.length,
      active: cards.filter((c) => c.status === "ACTIVE").length,
      drafts: cards.filter((c) => c.status === "DRAFT").length,
      opened: cards.filter((c) => c.openCount > 0).length,
      unwrapped: cards.filter((c) => c.unwrapCount > 0).length,
      totalViews: cards.reduce((sum, c) => sum + c.openCount, 0),
    };
    return NextResponse.json({ cards, settings, stats });
  } catch {
    return NextResponse.json(
      { error: "Could not load holiday cards. Check your MongoDB connection." },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const data = normalizeHolidayCardInput(body && typeof body === "object" ? body : {});

  if (!data.displayName) {
    return NextResponse.json({ error: "Recipient name is required." }, { status: 400 });
  }
  if (!data.slug || RESERVED_HOLIDAY_SLUGS.has(data.slug) || !isValidHolidaySlug(data.slug)) {
    return NextResponse.json(
      { error: "Choose a valid URL name (letters, numbers, and hyphens; avoid reserved site paths)." },
      { status: 400 }
    );
  }
  if (!data.headline || !data.message) {
    return NextResponse.json({ error: "Add both a headline and a message for the card." }, { status: 400 });
  }

  try {
    const collection = await getHolidayCardsCollection();
    const now = new Date();
    const record: HolidayCardRecord = {
      ...data,
      openCount: 0,
      unwrapCount: 0,
      firstOpenedAt: null,
      lastOpenedAt: null,
      firstUnwrappedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    const result = await collection.insertOne(record);
    return NextResponse.json(serializeHolidayCard({ ...record, _id: result.insertedId }), { status: 201 });
  } catch (error) {
    const duplicate = error && typeof error === "object" && "code" in error && error.code === 11000;
    return NextResponse.json(
      {
        error: duplicate
          ? `A card already exists at /${data.slug}/christmas. Pick a different slug.`
          : "Could not save this holiday card.",
      },
      { status: duplicate ? 409 : 503 }
    );
  }
}
