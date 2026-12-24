import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { isValidHolidaySlug, RESERVED_HOLIDAY_SLUGS } from "@/lib/christmas-types";
import {
  asHolidayCardId,
  getHolidayCardsCollection,
  normalizeHolidayCardInput,
  serializeHolidayCard,
} from "@/lib/christmas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const _id = asHolidayCardId(id);
  if (!_id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const collection = await getHolidayCardsCollection();
    const record = await collection.findOne({ _id });
    return record
      ? NextResponse.json(serializeHolidayCard(record))
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Could not load this holiday card." }, { status: 503 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const _id = asHolidayCardId(id);
  if (!_id) return NextResponse.json({ error: "Not found" }, { status: 404 });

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
    const previous = await collection.findOne({ _id });
    if (!previous) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const now = new Date();
    const update = { ...data, updatedAt: now };
    await collection.updateOne({ _id }, { $set: update });
    return NextResponse.json(serializeHolidayCard({ ...previous, ...update }));
  } catch (error) {
    const duplicate = error && typeof error === "object" && "code" in error && error.code === 11000;
    return NextResponse.json(
      {
        error: duplicate
          ? `Another card already uses /${data.slug}/christmas. Pick a different slug.`
          : "Could not update this holiday card.",
      },
      { status: duplicate ? 409 : 503 }
    );
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const _id = asHolidayCardId(id);
  if (!_id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const collection = await getHolidayCardsCollection();
    const result = await collection.deleteOne({ _id });
    return result.deletedCount
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Could not delete this holiday card." }, { status: 503 });
  }
}
