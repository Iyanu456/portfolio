import { ObjectId, type Document } from "mongodb";
import { getCollection } from "@/lib/mongodb";
import {
  DEFAULT_GROUP_TEMPLATES,
  GROUP_DEFAULT_THEME,
  THEME_LIST,
  cleanHolidayUrl,
  createDefaultHolidaySettings,
  humanizeHolidaySlug,
  interpolateHolidayText,
  isValidHolidaySlug,
  slugifyHolidayName,
  type HolidayCardDTO,
  type HolidayCardStatus,
  type HolidayCtaMode,
  type HolidayGroup,
  type HolidayPhoto,
  type HolidaySettingsDTO,
  type HolidayThemeId,
  type PresetTemplate,
  type UnknownSlugMode,
} from "@/lib/christmas-types";

export type HolidayCardRecord = Document & {
  _id?: ObjectId;
  slug: string;
  displayName: string;
  group: HolidayGroup;
  theme: HolidayThemeId;
  status: HolidayCardStatus;
  badgeText: string;
  headline: string;
  message: string;
  highlights: string[];
  psNote: string;
  signOff: string;
  photos: HolidayPhoto[];
  ctaMode: HolidayCtaMode;
  ctaLabel?: string;
  ctaUrl?: string;
  showPortfolioLinks: boolean;
  allowSound: boolean;
  openCount: number;
  unwrapCount: number;
  firstOpenedAt: Date | null;
  lastOpenedAt: Date | null;
  firstUnwrappedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type HolidaySettingsRecord = Document & {
  _id?: ObjectId;
  key: "global";
  year: string;
  unknownSlugMode: UnknownSlugMode;
  showHomeHolidayBanner: boolean;
  genericTemplate: PresetTemplate;
  groupTemplates: Record<HolidayGroup, PresetTemplate>;
  updatedAt: Date;
};

const GROUPS: HolidayGroup[] = ["partner", "friend", "roommate", "parent", "client", "generic", "other"];
const CTA_MODES: HolidayCtaMode[] = ["default", "custom", "hidden"];

const cleanText = (value: unknown, max: number) => String(value ?? "").replace(/\u0000/g, "").trim().slice(0, max);

export function isHolidayGroup(value: unknown): value is HolidayGroup {
  return GROUPS.includes(value as HolidayGroup);
}

export function isHolidayTheme(value: unknown): value is HolidayThemeId {
  return THEME_LIST.includes(value as HolidayThemeId);
}

export function normalizePresetTemplate(raw: unknown, fallback: PresetTemplate): PresetTemplate {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const theme = isHolidayTheme(input.theme) ? input.theme : fallback.theme;
  const ctaMode = CTA_MODES.includes(input.ctaMode as HolidayCtaMode) ? (input.ctaMode as HolidayCtaMode) : fallback.ctaMode;
  const ctaUrl = cleanHolidayUrl(input.ctaUrl);
  return {
    badgeText: cleanText(input.badgeText, 80) || fallback.badgeText,
    headline: cleanText(input.headline, 140) || fallback.headline,
    message: cleanText(input.message, 4000) || fallback.message,
    signOff: cleanText(input.signOff, 120) || fallback.signOff,
    theme,
    showPortfolioLinks: typeof input.showPortfolioLinks === "boolean" ? input.showPortfolioLinks : fallback.showPortfolioLinks,
    ctaMode,
    ctaLabel: cleanText(input.ctaLabel, 60) || undefined,
    ctaUrl: ctaUrl || undefined,
  };
}

export function normalizeHolidayCardInput(body: Record<string, unknown>) {
  const displayName = cleanText(body.displayName, 80);
  const rawSlug = cleanText(body.slug || displayName, 60);
  const slug = slugifyHolidayName(rawSlug);
  const group: HolidayGroup = isHolidayGroup(body.group) ? body.group : "other";
  const theme: HolidayThemeId = isHolidayTheme(body.theme) ? body.theme : GROUP_DEFAULT_THEME[group];
  const status: HolidayCardStatus = body.status === "DRAFT" ? "DRAFT" : "ACTIVE";
  const ctaMode: HolidayCtaMode = CTA_MODES.includes(body.ctaMode as HolidayCtaMode) ? (body.ctaMode as HolidayCtaMode) : "default";
  const highlights = Array.isArray(body.highlights)
    ? body.highlights.map((item) => cleanText(item, 140)).filter(Boolean).slice(0, 8)
    : [];
  const photos: HolidayPhoto[] = Array.isArray(body.photos)
    ? body.photos
        .map((item) => {
          if (typeof item === "string") {
            const url = cleanHolidayUrl(item);
            return url ? { url } : null;
          }
          if (item && typeof item === "object") {
            const record = item as Record<string, unknown>;
            const url = cleanHolidayUrl(record.url);
            if (!url) return null;
            const caption = cleanText(record.caption, 120);
            return caption ? { url, caption } : { url };
          }
          return null;
        })
        .filter((item): item is HolidayPhoto => item !== null)
        .slice(0, 5)
    : [];

  return {
    slug,
    displayName,
    group,
    theme,
    status,
    badgeText: cleanText(body.badgeText, 80),
    headline: cleanText(body.headline, 140),
    message: cleanText(body.message, 5000),
    highlights,
    psNote: cleanText(body.psNote, 1200),
    signOff: cleanText(body.signOff, 120),
    photos,
    ctaMode,
    ctaLabel: cleanText(body.ctaLabel, 60) || undefined,
    ctaUrl: cleanHolidayUrl(body.ctaUrl) || undefined,
    showPortfolioLinks: body.showPortfolioLinks !== false,
    allowSound: body.allowSound !== false,
  };
}

let indexesEnsured = false;

export async function getHolidayCardsCollection() {
  const collection = await getCollection<HolidayCardRecord>("holiday_cards");
  if (!indexesEnsured) {
    try {
      await Promise.all([
        collection.createIndex({ slug: 1 }, { unique: true }),
        collection.createIndex({ group: 1, status: 1, updatedAt: -1 }),
        collection.createIndex({ updatedAt: -1 }),
      ]);
      indexesEnsured = true;
    } catch {
      // Non-fatal; retry on next call.
    }
  }
  return collection;
}

export async function getHolidaySettingsCollection() {
  const collection = await getCollection<HolidaySettingsRecord>("holiday_settings");
  return collection;
}

export function serializeHolidayCard(record: HolidayCardRecord): HolidayCardDTO {
  const nowIso = new Date().toISOString();
  return {
    id: record._id ? record._id.toString() : "",
    slug: record.slug,
    displayName: record.displayName,
    group: isHolidayGroup(record.group) ? record.group : "other",
    theme: isHolidayTheme(record.theme) ? record.theme : "classic-christmas",
    status: record.status === "DRAFT" ? "DRAFT" : "ACTIVE",
    badgeText: record.badgeText || "",
    headline: record.headline || "Merry Christmas!",
    message: record.message || "",
    highlights: Array.isArray(record.highlights) ? record.highlights : [],
    psNote: record.psNote || "",
    signOff: record.signOff || "Warmly, Iyanu",
    photos: Array.isArray(record.photos) ? record.photos : [],
    ctaMode: CTA_MODES.includes(record.ctaMode) ? record.ctaMode : "default",
    ctaLabel: record.ctaLabel || undefined,
    ctaUrl: record.ctaUrl || undefined,
    showPortfolioLinks: record.showPortfolioLinks !== false,
    allowSound: record.allowSound !== false,
    openCount: Number(record.openCount || 0),
    unwrapCount: Number(record.unwrapCount || 0),
    firstOpenedAt: record.firstOpenedAt ? new Date(record.firstOpenedAt).toISOString() : null,
    lastOpenedAt: record.lastOpenedAt ? new Date(record.lastOpenedAt).toISOString() : null,
    firstUnwrappedAt: record.firstUnwrappedAt ? new Date(record.firstUnwrappedAt).toISOString() : null,
    createdAt: record.createdAt ? new Date(record.createdAt).toISOString() : nowIso,
    updatedAt: record.updatedAt ? new Date(record.updatedAt).toISOString() : nowIso,
  };
}

export function serializeHolidaySettings(record: Partial<HolidaySettingsRecord> | null): HolidaySettingsDTO {
  const defaults = createDefaultHolidaySettings();
  if (!record) return defaults;

  const groupTemplates = {} as Record<HolidayGroup, PresetTemplate>;
  for (const group of GROUPS) {
    groupTemplates[group] = normalizePresetTemplate(
      record.groupTemplates?.[group],
      DEFAULT_GROUP_TEMPLATES[group]
    );
  }

  return {
    year: /^\d{4}$/.test(String(record.year ?? "")) ? String(record.year) : defaults.year,
    unknownSlugMode: record.unknownSlugMode === "strict" ? "strict" : "friendly-generic",
    showHomeHolidayBanner: record.showHomeHolidayBanner === true,
    genericTemplate: normalizePresetTemplate(record.genericTemplate, defaults.genericTemplate),
    groupTemplates,
    updatedAt: record.updatedAt ? new Date(record.updatedAt).toISOString() : defaults.updatedAt,
  };
}

export async function getHolidaySettings(): Promise<HolidaySettingsDTO> {
  try {
    const collection = await getHolidaySettingsCollection();
    const record = await collection.findOne({ key: "global" });
    return serializeHolidaySettings(record);
  } catch {
    return createDefaultHolidaySettings();
  }
}

export function buildFallbackHolidayCard(displayName: string, slug: string, settings: HolidaySettingsDTO): HolidayCardDTO {
  const tpl = settings.genericTemplate;
  const nowIso = new Date().toISOString();
  return {
    id: "",
    slug,
    displayName,
    group: "generic",
    theme: tpl.theme,
    status: "ACTIVE",
    badgeText: interpolateHolidayText(tpl.badgeText, displayName, settings.year),
    headline: interpolateHolidayText(tpl.headline, displayName, settings.year),
    message: interpolateHolidayText(tpl.message, displayName, settings.year),
    highlights: [],
    psNote: "",
    signOff: interpolateHolidayText(tpl.signOff, displayName, settings.year),
    photos: [],
    ctaMode: tpl.ctaMode,
    ctaLabel: tpl.ctaLabel,
    ctaUrl: tpl.ctaUrl,
    showPortfolioLinks: tpl.showPortfolioLinks,
    allowSound: true,
    openCount: 0,
    unwrapCount: 0,
    firstOpenedAt: null,
    lastOpenedAt: null,
    firstUnwrappedAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    isFallback: true,
  };
}

export async function resolveHolidayCardBySlug(
  rawName: string,
  options: { preview?: boolean } = {}
): Promise<{ card: HolidayCardDTO; settings: HolidaySettingsDTO } | null> {
  const slug = slugifyHolidayName(decodeURIComponent(rawName || ""));
  if (!isValidHolidaySlug(slug)) return null;

  const settings = await getHolidaySettings();

  try {
    const collection = await getHolidayCardsCollection();
    const query = options.preview ? { slug } : { slug, status: "ACTIVE" as const };
    const record = await collection.findOne(query);
    if (record) {
      const card = serializeHolidayCard(record);
      return {
        card: {
          ...card,
          badgeText: interpolateHolidayText(card.badgeText, card.displayName, settings.year),
          headline: interpolateHolidayText(card.headline, card.displayName, settings.year),
          message: interpolateHolidayText(card.message, card.displayName, settings.year),
          signOff: interpolateHolidayText(card.signOff, card.displayName, settings.year),
          psNote: interpolateHolidayText(card.psNote, card.displayName, settings.year),
          isPreview: Boolean(options.preview),
        },
        settings,
      };
    }
  } catch {
    // Fall through to generic fallback when MongoDB is unavailable in dev.
  }

  if (settings.unknownSlugMode === "strict") return null;

  const displayName = humanizeHolidaySlug(slug);
  return {
    card: buildFallbackHolidayCard(displayName, slug, settings),
    settings,
  };
}

export async function resolveGenericHolidayCard(): Promise<{ card: HolidayCardDTO; settings: HolidaySettingsDTO }> {
  const settings = await getHolidaySettings();
  return {
    card: buildFallbackHolidayCard("Friend", "christmas", settings),
    settings,
  };
}

export function asHolidayCardId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export function resolveCardMetadataName(rawName: string): string | null {
  const slug = slugifyHolidayName(decodeURIComponent(rawName || ""));
  if (!isValidHolidaySlug(slug)) return null;
  return humanizeHolidaySlug(slug);
}
