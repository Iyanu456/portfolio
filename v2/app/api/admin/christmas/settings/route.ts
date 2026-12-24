import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import {
  DEFAULT_GROUP_TEMPLATES,
  createDefaultHolidaySettings,
  type HolidayGroup,
  type PresetTemplate,
} from "@/lib/christmas-types";
import {
  getHolidaySettings,
  getHolidaySettingsCollection,
  normalizePresetTemplate,
  serializeHolidaySettings,
} from "@/lib/christmas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GROUPS: HolidayGroup[] = ["partner", "friend", "roommate", "parent", "client", "generic", "other"];

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const settings = await getHolidaySettings();
  return NextResponse.json(settings);
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const defaults = createDefaultHolidaySettings();

  const yearRaw = String(body.year ?? defaults.year).trim();
  const year = /^\d{4}$/.test(yearRaw) ? yearRaw : defaults.year;
  const unknownSlugMode: "strict" | "friendly-generic" =
    body.unknownSlugMode === "strict" ? "strict" : "friendly-generic";
  const showHomeHolidayBanner = body.showHomeHolidayBanner === true;
  const genericTemplate = normalizePresetTemplate(body.genericTemplate, defaults.genericTemplate);

  const rawGroupTemplates =
    body.groupTemplates && typeof body.groupTemplates === "object"
      ? (body.groupTemplates as Record<string, unknown>)
      : {};
  const groupTemplates = {} as Record<HolidayGroup, PresetTemplate>;
  for (const group of GROUPS) {
    groupTemplates[group] = normalizePresetTemplate(
      rawGroupTemplates[group],
      DEFAULT_GROUP_TEMPLATES[group]
    );
  }

  try {
    const collection = await getHolidaySettingsCollection();
    const now = new Date();
    const record = {
      key: "global" as const,
      year,
      unknownSlugMode,
      showHomeHolidayBanner,
      genericTemplate,
      groupTemplates,
      updatedAt: now,
    };
    await collection.updateOne({ key: "global" }, { $set: record }, { upsert: true });
    return NextResponse.json(serializeHolidaySettings(record));
  } catch {
    return NextResponse.json({ error: "Could not save holiday settings." }, { status: 503 });
  }
}
