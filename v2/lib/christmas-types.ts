export type HolidayGroup =
  | "partner"
  | "friend"
  | "roommate"
  | "parent"
  | "client"
  | "generic"
  | "other";

export type HolidayThemeId =
  | "classic-christmas"
  | "babe-christmas"
  | "friends-christmas"
  | "roommates-christmas"
  | "parents-christmas"
  | "clients-christmas";

export type HolidayCardStatus = "ACTIVE" | "DRAFT";
export type HolidayCtaMode = "default" | "custom" | "hidden";
export type UnknownSlugMode = "friendly-generic" | "strict";

export type HolidayPhoto = {
  url: string;
  caption?: string;
};

export type PresetTemplate = {
  badgeText: string;
  headline: string;
  message: string;
  signOff: string;
  theme: HolidayThemeId;
  showPortfolioLinks: boolean;
  ctaMode: HolidayCtaMode;
  ctaLabel?: string;
  ctaUrl?: string;
};

export type HolidayCardDTO = {
  id: string;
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
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  firstUnwrappedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isFallback?: boolean;
  isPreview?: boolean;
};

export type HolidaySettingsDTO = {
  year: string;
  unknownSlugMode: UnknownSlugMode;
  showHomeHolidayBanner: boolean;
  genericTemplate: PresetTemplate;
  groupTemplates: Record<HolidayGroup, PresetTemplate>;
  updatedAt: string;
};

export type ThemeConfig = {
  id: HolidayThemeId;
  name: string;
  subtitle: string;
  defaultGroup: HolidayGroup;
  swatch: [string, string, string, string];
  boxColor: string;
  boxShade: string;
  ribbonColor: string;
  ribbonHighlight: string;
  tagPaper: string;
  tagInk: string;
  garlandMode: "holly" | "mistletoe" | "baubles" | "globe-lights" | "wreath" | "marquee";
  particleMode: "snow-stars" | "candle-hearts" | "tinsel-confetti" | "warm-hearth" | "gold-morning" | "winter-gala";
  bulbColors: string[];
  sealColor: string;
  accentColor: string;
  isLightCard: boolean;
  highlightsHeading: string;
  unwrapLabel: string;
  psPrompt: string;
};

export const THEME_LIST: HolidayThemeId[] = [
  "classic-christmas",
  "babe-christmas",
  "friends-christmas",
  "roommates-christmas",
  "parents-christmas",
  "clients-christmas",
];

export const THEME_CONFIGS: Record<HolidayThemeId, ThemeConfig> = {
  "classic-christmas": {
    id: "classic-christmas",
    name: "Evergreen & Candy Red",
    subtitle: "Classic pine, velvet ribbon, falling snow & warm gold stars",
    defaultGroup: "generic",
    swatch: ["#0C2A1A", "#C11E32", "#F7CA6C", "#FFFDF8"],
    boxColor: "#B91C2C",
    boxShade: "#80111D",
    ribbonColor: "#F5C663",
    ribbonHighlight: "#FFE9A8",
    tagPaper: "#FFF9EE",
    tagInk: "#1B3B28",
    garlandMode: "holly",
    particleMode: "snow-stars",
    bulbColors: ["#FFD166", "#FF5C6C", "#5CE1A0", "#FFF3D6"],
    sealColor: "#A91B29",
    accentColor: "#C11E32",
    isLightCard: true,
    highlightsHeading: "Little moments worth keeping",
    unwrapLabel: "Tap to unwrap your gift",
    psPrompt: "Break the seal for a P.S. note",
  },
  "babe-christmas": {
    id: "babe-christmas",
    name: "Mistletoe & Candlelight",
    subtitle: "Deep wine velvet, rose-gold mistletoe & heart-bokeh glow",
    defaultGroup: "partner",
    swatch: ["#2B0915", "#7B1E3A", "#F3C7A6", "#FFE8E0"],
    boxColor: "#6B162D",
    boxShade: "#430B1B",
    ribbonColor: "#F2C4A2",
    ribbonHighlight: "#FFE5D1",
    tagPaper: "#FFF1EA",
    tagInk: "#4A1021",
    garlandMode: "mistletoe",
    particleMode: "candle-hearts",
    bulbColors: ["#FFE0C2", "#F6B4A8", "#FFD88A", "#FFF0E6"],
    sealColor: "#9E1F3A",
    accentColor: "#B83B5E",
    isLightCard: false,
    highlightsHeading: "A few things I adore about our year",
    unwrapLabel: "Open your Christmas gift",
    psPrompt: "Break the heart seal for a secret P.S.",
  },
  "friends-christmas": {
    id: "friends-christmas",
    name: "Holiday Party & Tinsel",
    subtitle: "Merry spruce, berry red baubles & explosive tinsel confetti",
    defaultGroup: "friend",
    swatch: ["#0B332F", "#DE354C", "#FFD166", "#FFF8EB"],
    boxColor: "#D9324A",
    boxShade: "#961B2E",
    ribbonColor: "#FFD166",
    ribbonHighlight: "#FFF0B3",
    tagPaper: "#FFF9EE",
    tagInk: "#0E3B35",
    garlandMode: "baubles",
    particleMode: "tinsel-confetti",
    bulbColors: ["#FFD166", "#FF5964", "#4AD9B1", "#FFF5D6"],
    sealColor: "#DE354C",
    accentColor: "#DE354C",
    isLightCard: true,
    highlightsHeading: "Official 2026 Highlights",
    unwrapLabel: "Pop open your gift",
    psPrompt: "Tap the seal for one last thing",
  },
  "roommates-christmas": {
    id: "roommates-christmas",
    name: "Hearth, Cocoa & Lights",
    subtitle: "Warm fireplace glow, globe lights & house holiday edition",
    defaultGroup: "roommate",
    swatch: ["#23120B", "#C92A2A", "#F4A958", "#FFF3DC"],
    boxColor: "#1D4E35",
    boxShade: "#113121",
    ribbonColor: "#F2A54F",
    ribbonHighlight: "#FFD89B",
    tagPaper: "#FFF4E1",
    tagInk: "#3A1E13",
    garlandMode: "globe-lights",
    particleMode: "warm-hearth",
    bulbColors: ["#FFC86B", "#FF9A4D", "#FFE8A8", "#FF6B5A"],
    sealColor: "#B43025",
    accentColor: "#C92A2A",
    isLightCard: true,
    highlightsHeading: "House Year-in-Review Receipt",
    unwrapLabel: "Unwrap the house gift",
    psPrompt: "Break the seal for the house P.S.",
  },
  "parents-christmas": {
    id: "parents-christmas",
    name: "Christmas Morning & Gold",
    subtitle: "Warm sunlit ivory, cranberry velvet & gold-foil heirloom wreath",
    defaultGroup: "parent",
    swatch: ["#FFF7EA", "#741527", "#1B4332", "#D4A039"],
    boxColor: "#741527",
    boxShade: "#4B0C18",
    ribbonColor: "#DCAC4C",
    ribbonHighlight: "#F7DC94",
    tagPaper: "#FFFCF5",
    tagInk: "#4A1822",
    garlandMode: "wreath",
    particleMode: "gold-morning",
    bulbColors: ["#F6C96E", "#FFE7AD", "#E09A43", "#FFF6DD"],
    sealColor: "#741527",
    accentColor: "#741527",
    isLightCard: true,
    highlightsHeading: "What I am grateful for this year",
    unwrapLabel: "Open your Christmas card",
    psPrompt: "Tap the gold seal for a P.S. note",
  },
  "clients-christmas": {
    id: "clients-christmas",
    name: "Grand Winter Gala",
    subtitle: "Royal winter navy, champagne gold & shimmering marquee lights",
    defaultGroup: "client",
    swatch: ["#0A1628", "#163052", "#E9C46A", "#F5F8FC"],
    boxColor: "#142B4D",
    boxShade: "#0B192E",
    ribbonColor: "#E9C46A",
    ribbonHighlight: "#FBF0C9",
    tagPaper: "#FBF9F4",
    tagInk: "#0E2038",
    garlandMode: "marquee",
    particleMode: "winter-gala",
    bulbColors: ["#F4D388", "#FFF7DF", "#D8A94B", "#E2ECFA"],
    sealColor: "#B78B2E",
    accentColor: "#B78B2E",
    isLightCard: false,
    highlightsHeading: "2026 in Good Company",
    unwrapLabel: "Unwrap season's greetings",
    psPrompt: "Open the sealed note",
  },
};

export const GROUP_OPTIONS: {
  id: HolidayGroup;
  label: string;
  shortLabel: string;
  defaultTheme: HolidayThemeId;
  description: string;
}[] = [
  { id: "partner", label: "Partner / Babe", shortLabel: "Partner", defaultTheme: "babe-christmas", description: "Romantic candlelit mistletoe & heart seal" },
  { id: "friend", label: "Friends", shortLabel: "Friends", defaultTheme: "friends-christmas", description: "Playful confetti burst & festive energy" },
  { id: "roommate", label: "Roommates", shortLabel: "Roommates", defaultTheme: "roommates-christmas", description: "Cozy fireplace lights & house review" },
  { id: "parent", label: "Parents / Family", shortLabel: "Parents", defaultTheme: "parents-christmas", description: "Warm ivory, wreath & gold-foil warmth" },
  { id: "client", label: "Clients & Collaborators", shortLabel: "Clients", defaultTheme: "clients-christmas", description: "Winter gala thank-you & 2027 bridge" },
  { id: "generic", label: "Generic Default", shortLabel: "Generic", defaultTheme: "classic-christmas", description: "Warm classic Christmas for any link" },
  { id: "other", label: "Other", shortLabel: "Other", defaultTheme: "classic-christmas", description: "Custom card outside main groups" },
];

export const GROUP_DEFAULT_THEME: Record<HolidayGroup, HolidayThemeId> = {
  partner: "babe-christmas",
  friend: "friends-christmas",
  roommate: "roommates-christmas",
  parent: "parents-christmas",
  client: "clients-christmas",
  generic: "classic-christmas",
  other: "classic-christmas",
};

export const RESERVED_HOLIDAY_SLUGS = new Set([
  "admin",
  "api",
  "about",
  "contact",
  "design",
  "journal",
  "shelf",
  "substack",
  "support",
  "work",
  "christmas",
  "robots",
  "sitemap",
  "favicon",
  "next",
  "_next",
]);

export function slugifyHolidayName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export function isValidHolidaySlug(slug: string): boolean {
  if (!slug || RESERVED_HOLIDAY_SLUGS.has(slug)) return false;
  return /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/.test(slug);
}

export function humanizeHolidaySlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ") || "Friend";
}

export function interpolateHolidayText(template: string, name: string, year: string): string {
  return template
    .replace(/\{name\}/gi, name)
    .replace(/\{year\}/gi, year);
}

export function cleanHolidayUrl(value: unknown): string {
  const raw = String(value ?? "").trim().slice(0, 2048);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  if (/^(https?:\/\/|mailto:)/i.test(raw)) return raw;
  return "";
}

export const DEFAULT_GROUP_TEMPLATES: Record<HolidayGroup, PresetTemplate> = {
  partner: {
    badgeText: "Under the Mistletoe",
    headline: "Merry Christmas, {name}",
    message:
      "You made this entire year softer, brighter, and infinitely more fun. Out of every gift under the tree, having you in my corner is still my favorite thing.\n\nThank you for the laughs, the patience, the late-night talks, and the quiet magic you bring into ordinary days. Here's to more warmth, more adventures, and a brand-new year with you.",
    signOff: "With all my love, Iyanu",
    theme: "babe-christmas",
    showPortfolioLinks: false,
    ctaMode: "hidden",
  },
  friend: {
    badgeText: "Nice List · Certified",
    headline: "Merry Christmas, {name}!",
    message:
      "Just wanted to drop a tiny digital Christmas box in your inbox and say thank you for being such a real one this year.\n\nWishing you good food, zero stress, ridiculous laughs, and a 2027 that feels like an upgrade in every direction. Let's catch up properly soon!",
    signOff: "Cheers always, Iyanu",
    theme: "friends-christmas",
    showPortfolioLinks: true,
    ctaMode: "default",
  },
  roommate: {
    badgeText: "House Holiday Edition",
    headline: "Merry Christmas, {name}!",
    message:
      "We officially survived another full year under the same roof — and somehow still like each other (mostly).\n\nThank you for the random kitchen conversations, the shared chaos, and making our place actually feel like home. Wishing you the coziest Christmas ever and a great year ahead!",
    signOff: "From across the hallway, Iyanu",
    theme: "roommates-christmas",
    showPortfolioLinks: true,
    ctaMode: "default",
  },
  parent: {
    badgeText: "With Deep Gratitude",
    headline: "Merry Christmas, {name}",
    message:
      "Thank you for your constant love, prayers, wisdom, and unwavering support through every season of this year.\n\nEvery good thing I build stands on the foundation you gave me. May this Christmas bring peace, warmth, good health, and deep joy to our home.",
    signOff: "With love and gratitude, Iyanu",
    theme: "parents-christmas",
    showPortfolioLinks: false,
    ctaMode: "hidden",
  },
  client: {
    badgeText: "Season's Greetings · {year}",
    headline: "Warmest wishes, {name}",
    message:
      "Thank you for trusting me with your vision and collaborating on meaningful work this year. Building together has genuinely been one of the highlights of my {year}.\n\nWishing you and your team a restful holiday season, bright celebrations, and an ambitious, joyful year ahead.",
    signOff: "Warmly, Iyanu Oyerinde",
    theme: "clients-christmas",
    showPortfolioLinks: true,
    ctaMode: "default",
  },
  generic: {
    badgeText: "A Little Christmas Gift",
    headline: "Merry Christmas, {name}!",
    message:
      "I made a small corner of my website just to send a little holiday warmth your way. Thank you for crossing paths with me and being part of my {year}.\n\nMay your holidays be full of peace, good company, great food, and fresh sparks of joy heading into the new year.",
    signOff: "Warmly, Iyanu",
    theme: "classic-christmas",
    showPortfolioLinks: true,
    ctaMode: "default",
  },
  other: {
    badgeText: "Season's Greetings",
    headline: "Merry Christmas, {name}!",
    message:
      "Sending you warm holiday wishes and a little festive spark straight from my corner of the web.\n\nWishing you peace, joy, and bright beginnings as we step into a new year.",
    signOff: "Warmly, Iyanu",
    theme: "classic-christmas",
    showPortfolioLinks: true,
    ctaMode: "default",
  },
};

export function createDefaultHolidaySettings(): HolidaySettingsDTO {
  return {
    year: String(new Date().getFullYear()),
    unknownSlugMode: "friendly-generic",
    showHomeHolidayBanner: false,
    genericTemplate: { ...DEFAULT_GROUP_TEMPLATES.generic },
    groupTemplates: Object.fromEntries(
      Object.entries(DEFAULT_GROUP_TEMPLATES).map(([k, v]) => [k, { ...v }])
    ) as Record<HolidayGroup, PresetTemplate>,
    updatedAt: new Date().toISOString(),
  };
}
