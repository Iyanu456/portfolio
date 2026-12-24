"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Gift,
  ImagePlus,
  LoaderCircle,
  MessageSquareHeart,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  GROUP_OPTIONS,
  THEME_CONFIGS,
  THEME_LIST,
  createDefaultHolidaySettings,
  interpolateHolidayText,
  slugifyHolidayName,
  type HolidayCardDTO,
  type HolidayGroup,
  type HolidayPhoto,
  type HolidaySettingsDTO,
  type HolidayThemeId,
  type PresetTemplate,
} from "@/lib/christmas-types";
import HolidayGiftExperience from "@/components/christmas/holiday-gift-experience";

type Stats = {
  total: number;
  active: number;
  drafts: number;
  opened: number;
  unwrapped: number;
  totalViews: number;
};

type FormCard = {
  displayName: string;
  slug: string;
  group: HolidayGroup;
  theme: HolidayThemeId;
  status: "ACTIVE" | "DRAFT";
  badgeText: string;
  headline: string;
  message: string;
  highlights: string[];
  psNote: string;
  signOff: string;
  photos: HolidayPhoto[];
  ctaMode: "default" | "custom" | "hidden";
  ctaLabel: string;
  ctaUrl: string;
  showPortfolioLinks: boolean;
  allowSound: boolean;
};

const emptyStats: Stats = { total: 0, active: 0, drafts: 0, opened: 0, unwrapped: 0, totalViews: 0 };

function formFromTemplate(tpl: PresetTemplate, group: HolidayGroup): FormCard {
  return {
    displayName: "",
    slug: "",
    group,
    theme: tpl.theme,
    status: "ACTIVE",
    badgeText: tpl.badgeText,
    headline: tpl.headline,
    message: tpl.message,
    highlights: [],
    psNote: "",
    signOff: tpl.signOff,
    photos: [],
    ctaMode: tpl.ctaMode,
    ctaLabel: tpl.ctaLabel || "",
    ctaUrl: tpl.ctaUrl || "",
    showPortfolioLinks: tpl.showPortfolioLinks,
    allowSound: true,
  };
}

function formFromCard(card: HolidayCardDTO): FormCard {
  return {
    displayName: card.displayName,
    slug: card.slug,
    group: card.group,
    theme: card.theme,
    status: card.status,
    badgeText: card.badgeText,
    headline: card.headline,
    message: card.message,
    highlights: [...card.highlights],
    psNote: card.psNote,
    signOff: card.signOff,
    photos: [...card.photos],
    ctaMode: card.ctaMode,
    ctaLabel: card.ctaLabel || "",
    ctaUrl: card.ctaUrl || "",
    showPortfolioLinks: card.showPortfolioLinks,
    allowSound: card.allowSound,
  };
}

export default function AdminChristmas() {
  const router = useRouter();
  const [tab, setTab] = useState<"cards" | "settings">("cards");
  const [cards, setCards] = useState<HolidayCardDTO[]>([]);
  const [settings, setSettings] = useState<HolidaySettingsDTO>(createDefaultHolidaySettings);
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filterGroup, setFilterGroup] = useState<"all" | HolidayGroup>("all");
  const [search, setSearch] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormCard>(() =>
    formFromTemplate(createDefaultHolidaySettings().groupTemplates.friend, "friend")
  );
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [highlightDraft, setHighlightDraft] = useState("");
  const [mobileEditorPane, setMobileEditorPane] = useState<"form" | "preview">("form");

  // Settings tab state
  const [savingSettings, setSavingSettings] = useState(false);
  const [editingTemplateKey, setEditingTemplateKey] = useState<"generic" | HolidayGroup>("generic");

  async function loadAll() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/christmas", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load holiday cards.");
      setCards(data.cards || []);
      setSettings(data.settings || createDefaultHolidaySettings());
      setStats(data.stats || emptyStats);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load holiday cards.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  function flashNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? "" : current));
    }, 3200);
  }

  function copyText(text: string, key: string, message: string) {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      flashNotice(message);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? "" : prev)), 1800);
    });
  }

  function openNewCard(defaultGroup: HolidayGroup = "friend") {
    const tpl = settings.groupTemplates[defaultGroup] || settings.genericTemplate;
    setEditingId(null);
    setSlugTouched(false);
    setHighlightDraft("");
    setMobileEditorPane("form");
    setForm(formFromTemplate(tpl, defaultGroup));
    setEditorOpen(true);
  }

  function openEditCard(card: HolidayCardDTO) {
    setEditingId(card.id);
    setSlugTouched(true);
    setHighlightDraft("");
    setMobileEditorPane("form");
    setForm(formFromCard(card));
    setEditorOpen(true);
  }

  function applyGroupTemplate(group: HolidayGroup) {
    const tpl = settings.groupTemplates[group] || settings.genericTemplate;
    setForm((prev) => ({
      ...prev,
      group,
      theme: tpl.theme,
      badgeText: tpl.badgeText,
      headline: tpl.headline,
      message: tpl.message,
      signOff: tpl.signOff,
      showPortfolioLinks: tpl.showPortfolioLinks,
      ctaMode: tpl.ctaMode,
      ctaLabel: tpl.ctaLabel || "",
      ctaUrl: tpl.ctaUrl || "",
    }));
    flashNotice(`Applied ${group} template.`);
  }

  async function handleSaveCard(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const endpoint = editingId ? `/api/admin/christmas/${editingId}` : "/api/admin/christmas";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save holiday card.");
      setEditorOpen(false);
      flashNotice(editingId ? `Updated card for ${data.displayName}.` : `Created card for ${data.displayName}!`);
      await loadAll();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save card.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCard(card: HolidayCardDTO) {
    if (!confirm(`Delete the Christmas card for “${card.displayName}”? This cannot be undone.`)) return;
    const response = await fetch(`/api/admin/christmas/${card.id}`, { method: "DELETE" });
    if (response.ok) {
      flashNotice(`Deleted card for ${card.displayName}.`);
      await loadAll();
    } else {
      setError("Could not delete this card.");
    }
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (form.photos.length >= 5) {
      setError("You can attach up to 5 keepsake photos per card.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const payload = new FormData();
      payload.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: payload });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed.");
      setForm((prev) => ({
        ...prev,
        photos: [...prev.photos, { url: data.url, caption: "" }],
      }));
      flashNotice("Photo uploaded.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setError("");
    try {
      const response = await fetch("/api/admin/christmas/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save settings.");
      setSettings(data);
      flashNotice("Holiday defaults saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save holiday settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((card) => {
      if (filterGroup !== "all" && card.group !== filterGroup) return false;
      if (!q) return true;
      return (
        card.displayName.toLowerCase().includes(q) ||
        card.slug.toLowerCase().includes(q) ||
        card.badgeText.toLowerCase().includes(q)
      );
    });
  }, [cards, filterGroup, search]);

  const previewName = form.displayName.trim() || "Blessing";
  const previewCard: HolidayCardDTO = useMemo(
    () => ({
      id: editingId || "preview",
      slug: form.slug || "preview",
      displayName: previewName,
      group: form.group,
      theme: form.theme,
      status: form.status,
      badgeText: interpolateHolidayText(form.badgeText, previewName, settings.year),
      headline: interpolateHolidayText(form.headline || "Merry Christmas, {name}!", previewName, settings.year),
      message: interpolateHolidayText(form.message || "Your message will appear here.", previewName, settings.year),
      highlights: form.highlights,
      psNote: interpolateHolidayText(form.psNote, previewName, settings.year),
      signOff: interpolateHolidayText(form.signOff || "Warmly, Iyanu", previewName, settings.year),
      photos: form.photos,
      ctaMode: form.ctaMode,
      ctaLabel: form.ctaLabel || undefined,
      ctaUrl: form.ctaUrl || undefined,
      showPortfolioLinks: form.showPortfolioLinks,
      allowSound: form.allowSound,
      openCount: 0,
      unwrapCount: 0,
      firstOpenedAt: null,
      lastOpenedAt: null,
      firstUnwrappedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPreview: true,
    }),
    [editingId, form, previewName, settings.year]
  );

  const activeTemplate: PresetTemplate =
    editingTemplateKey === "generic"
      ? settings.genericTemplate
      : settings.groupTemplates[editingTemplateKey];

  function updateActiveTemplate(patch: Partial<PresetTemplate>) {
    setSettings((prev) => {
      if (editingTemplateKey === "generic") {
        return { ...prev, genericTemplate: { ...prev.genericTemplate, ...patch } };
      }
      return {
        ...prev,
        groupTemplates: {
          ...prev.groupTemplates,
          [editingTemplateKey]: { ...prev.groupTemplates[editingTemplateKey], ...patch },
        },
      };
    });
  }

  function getAbsoluteUrl(path: string) {
    if (typeof window === "undefined") return path;
    return `${window.location.origin}${path}`;
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900"
          >
            <ArrowLeft size={13} /> Back to Iyanu Studio
          </Link>
          <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-[#C11E32]">
            Holiday Cards · {settings.year}
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
            Christmas Gift Cards
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Create personalized gift links at <code className="rounded bg-white px-1.5 py-0.5 text-xs border border-neutral-200">/name/christmas</code> with custom festive themes and secret P.S. notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/christmas"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm hover:bg-neutral-50"
          >
            <ExternalLink size={14} /> View generic card
          </Link>
          <button
            type="button"
            onClick={() => openNewCard("friend")}
            className="inline-flex items-center gap-2 rounded-full bg-[#173F2B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#B91C2C]"
          >
            <Plus size={16} /> New card
          </button>
        </div>
      </header>

      {/* Alerts */}
      {error && (
        <div role="alert" className="mt-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <X size={15} />
          </button>
        </div>
      )}
      {notice && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* KPI Strip */}
      <section className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total cards", value: stats.total, icon: Gift },
          { label: "Active links", value: stats.active, icon: Sparkles },
          { label: "Opened", value: stats.opened, icon: Eye },
          { label: "Unwrapped", value: stats.unwrapped, icon: MessageSquareHeart },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-500">{item.label}</span>
              <item.icon size={16} className="text-neutral-400" />
            </div>
            <p className="mt-2.5 text-2xl font-semibold tabular-nums tracking-tight">
              {loading ? "—" : item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Main Tabs */}
      <div className="mt-8 flex items-center gap-2 border-b border-neutral-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("cards")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
            tab === "cards" ? "bg-ink text-white" : "border border-neutral-200 bg-white text-neutral-600"
          }`}
        >
          <Gift size={13} /> Recipient cards ({cards.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("settings")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
            tab === "settings" ? "bg-ink text-white" : "border border-neutral-200 bg-white text-neutral-600"
          }`}
        >
          <Settings size={13} /> Defaults & templates
        </button>
      </div>

      {/* TAB 1: Recipient Cards */}
      {tab === "cards" && (
        <section className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFilterGroup("all")}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  filterGroup === "all" ? "bg-ink text-white" : "border border-neutral-200 bg-white text-neutral-600"
                }`}
              >
                All
              </button>
              {GROUP_OPTIONS.filter((g) => g.id !== "generic").map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilterGroup(opt.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    filterGroup === opt.id ? "bg-ink text-white" : "border border-neutral-200 bg-white text-neutral-600"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or slug…"
                className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#C11E32]"
              />
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white">
            {loading ? (
              <p className="p-8 text-sm text-neutral-500">Loading holiday cards…</p>
            ) : filteredCards.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <Gift size={28} className="mx-auto text-[#C11E32]" />
                <h2 className="mt-4 text-base font-semibold">
                  {cards.length === 0 ? "Your first Christmas card starts here." : "No matching cards."}
                </h2>
                <p className="mt-1.5 text-sm text-neutral-500">
                  {cards.length === 0
                    ? "Create special cards for your babe, roommates, friends, parents, or clients."
                    : "Try clearing your search or switching group filters."}
                </p>
                {cards.length === 0 && (
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => openNewCard("partner")}
                      className="rounded-full bg-[#6B162D] px-4 py-2 text-xs font-semibold text-white"
                    >
                      + Partner / Babe
                    </button>
                    <button
                      type="button"
                      onClick={() => openNewCard("friend")}
                      className="rounded-full bg-[#173F2B] px-4 py-2 text-xs font-semibold text-white"
                    >
                      + Friend
                    </button>
                    <button
                      type="button"
                      onClick={() => openNewCard("client")}
                      className="rounded-full bg-[#142B4D] px-4 py-2 text-xs font-semibold text-white"
                    >
                      + Client
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {filteredCards.map((card) => {
                  const theme = THEME_CONFIGS[card.theme];
                  const urlPath = `/${card.slug}/christmas`;
                  const fullUrl = getAbsoluteUrl(urlPath);
                  const dmText = `Hey ${card.displayName}, I made a little Christmas gift for you 🎄\n${fullUrl}`;
                  return (
                    <div
                      key={card.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center -space-x-1" title={theme.name}>
                            {theme.swatch.slice(0, 3).map((hex) => (
                              <span
                                key={hex}
                                className="inline-block h-3.5 w-3.5 rounded-full border border-white"
                                style={{ background: hex }}
                              />
                            ))}
                          </span>
                          <h3 className="truncate font-semibold">{card.displayName}</h3>
                          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-neutral-600">
                            {card.group}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                              card.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {card.status === "ACTIVE" ? "Active" : "Draft"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-neutral-500">
                          <span className="font-mono text-neutral-700">{urlPath}</span> · {theme.name} ·{" "}
                          {card.openCount > 0 || card.unwrapCount > 0
                            ? `${card.openCount} opens · ${card.unwrapCount} unwraps`
                            : "Not opened yet"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(fullUrl, `url-${card.id}`, `Copied link for ${card.displayName}.`)}
                          title="Copy card link"
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-2 text-xs hover:bg-neutral-50"
                        >
                          {copiedKey === `url-${card.id}` ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                          <span className="hidden sm:inline">Link</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(dmText, `dm-${card.id}`, `Copied DM message for ${card.displayName}.`)}
                          title="Copy WhatsApp/DM message"
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-2 text-xs hover:bg-neutral-50"
                        >
                          {copiedKey === `dm-${card.id}` ? <Check size={13} className="text-emerald-600" /> : <MessageSquareHeart size={13} />}
                          <span className="hidden sm:inline">DM</span>
                        </button>
                        <Link
                          href={`${urlPath}?preview=1`}
                          target="_blank"
                          title={`Preview ${card.displayName}'s card`}
                          className="rounded-lg border border-neutral-200 p-2 hover:bg-neutral-50"
                        >
                          <ExternalLink size={14} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditCard(card)}
                          aria-label={`Edit ${card.displayName}`}
                          className="rounded-lg border border-neutral-200 p-2 hover:bg-neutral-50"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCard(card)}
                          aria-label={`Delete ${card.displayName}`}
                          className="rounded-lg border border-neutral-200 p-2 text-neutral-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <p className="mt-4 text-xs text-neutral-500">
            Unknown URL mode is currently{" "}
            <strong>
              {settings.unknownSlugMode === "friendly-generic"
                ? "Friendly generic (any /name/christmas works automatically)"
                : "Strict (only active cards below work)"}
            </strong>
            . Opens & unwraps ignore local dev traffic and link-preview bots (WhatsApp, iMessage, Slack, X).
          </p>
        </section>
      )}

      {/* TAB 2: Defaults & Group Templates */}
      {tab === "settings" && (
        <form onSubmit={(e) => void handleSaveSettings(e)} className="mt-6 space-y-6">
          <div className="grid gap-4 rounded-xl border border-neutral-200 bg-white p-5 sm:grid-cols-3">
            <label className="block text-xs font-medium text-neutral-700">
              Campaign year
              <input
                type="text"
                maxLength={4}
                value={settings.year}
                onChange={(e) => setSettings((s) => ({ ...s, year: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
              />
            </label>

            <label className="block text-xs font-medium text-neutral-700">
              Unknown <code className="font-mono">/name/christmas</code> URLs
              <select
                value={settings.unknownSlugMode}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    unknownSlugMode: e.target.value === "strict" ? "strict" : "friendly-generic",
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
              >
                <option value="friendly-generic">Friendly generic (auto-personalize name)</option>
                <option value="strict">Strict (only pre-created cards)</option>
              </select>
            </label>

            <label className="flex items-start gap-2.5 pt-5 text-xs text-neutral-700">
              <input
                type="checkbox"
                checked={settings.showHomeHolidayBanner}
                onChange={(e) => setSettings((s) => ({ ...s, showHomeHolidayBanner: e.target.checked }))}
                className="mt-0.5"
              />
              <span>
                <strong className="block text-neutral-900">Homepage holiday banner</strong>
                Keep off if you only want direct card links.
              </span>
            </label>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <h2 className="text-base font-semibold">Editable message templates</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Use <code className="rounded bg-neutral-100 px-1">{"{name}"}</code> and{" "}
              <code className="rounded bg-neutral-100 px-1">{"{year}"}</code> placeholders.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {(["generic", "partner", "friend", "roommate", "parent", "client", "other"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setEditingTemplateKey(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
                    editingTemplateKey === key
                      ? "bg-[#173F2B] text-white"
                      : "border border-neutral-200 bg-neutral-50 text-neutral-700"
                  }`}
                >
                  {key === "generic" ? "Generic fallback" : key}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-neutral-700">
                Default theme
                <select
                  value={activeTemplate.theme}
                  onChange={(e) => updateActiveTemplate({ theme: e.target.value as HolidayThemeId })}
                  className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
                >
                  {THEME_LIST.map((id) => (
                    <option key={id} value={id}>
                      {THEME_CONFIGS[id].name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium text-neutral-700">
                Badge / eyebrow
                <input
                  type="text"
                  value={activeTemplate.badgeText}
                  onChange={(e) => updateActiveTemplate({ badgeText: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-xs font-medium text-neutral-700 sm:col-span-2">
                Headline
                <input
                  type="text"
                  value={activeTemplate.headline}
                  onChange={(e) => updateActiveTemplate({ headline: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-xs font-medium text-neutral-700 sm:col-span-2">
                Message body
                <textarea
                  rows={5}
                  value={activeTemplate.message}
                  onChange={(e) => updateActiveTemplate({ message: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm leading-relaxed"
                />
              </label>

              <label className="block text-xs font-medium text-neutral-700">
                Sign-off
                <input
                  type="text"
                  value={activeTemplate.signOff}
                  onChange={(e) => updateActiveTemplate({ signOff: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
                />
              </label>

              <label className="flex items-center gap-2 pt-5 text-xs text-neutral-700">
                <input
                  type="checkbox"
                  checked={activeTemplate.showPortfolioLinks}
                  onChange={(e) => updateActiveTemplate({ showPortfolioLinks: e.target.checked })}
                />
                Show portfolio bridge links on unwrapped card
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white hover:bg-[#B91C2C] disabled:opacity-60"
            >
              {savingSettings ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
              Save defaults & templates
            </button>
          </div>
        </form>
      )}

      {/* EDITOR MODAL WITH LIVE UNWRAP PREVIEW */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? "Edit Christmas card" : "Create Christmas card"}
        >
          <div className="flex max-h-[92svh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-[#F7F5F0] shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-3.5">
              <div>
                <h2 className="text-base font-semibold">
                  {editingId ? `Edit ${form.displayName || "card"}` : "New Christmas gift card"}
                </h2>
                <p className="font-mono text-[11px] text-neutral-500">
                  /{form.slug || "name"}/christmas
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-full border border-neutral-200 p-0.5 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileEditorPane("form")}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${mobileEditorPane === "form" ? "bg-ink text-white" : ""}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileEditorPane("preview")}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${mobileEditorPane === "preview" ? "bg-ink text-white" : ""}`}
                  >
                    Preview
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Close editor"
                  className="rounded-full border border-neutral-200 p-2 hover:bg-neutral-100"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1.08fr_0.92fr]">
              {/* Left Form */}
              <form
                onSubmit={(e) => void handleSaveCard(e)}
                className={`space-y-4 p-5 lg:block ${mobileEditorPane === "preview" ? "hidden" : "block"}`}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-neutral-700">
                    Recipient name *
                    <input
                      type="text"
                      required
                      value={form.displayName}
                      placeholder="e.g. Blessing, Mum & Dad"
                      onChange={(e) => {
                        const name = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          displayName: name,
                          slug: slugTouched ? prev.slug : slugifyHolidayName(name),
                        }));
                      }}
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                    />
                  </label>

                  <label className="block text-xs font-medium text-neutral-700">
                    URL slug *
                    <input
                      type="text"
                      required
                      value={form.slug}
                      placeholder="blessing"
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((prev) => ({ ...prev, slug: slugifyHolidayName(e.target.value) }));
                      }}
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                  <label className="block text-xs font-medium text-neutral-700">
                    Group
                    <select
                      value={form.group}
                      onChange={(e) => setForm((prev) => ({ ...prev, group: e.target.value as HolidayGroup }))}
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                    >
                      {GROUP_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => applyGroupTemplate(form.group)}
                    className="self-end rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs font-medium hover:bg-neutral-50"
                  >
                    Apply template
                  </button>

                  <label className="block text-xs font-medium text-neutral-700">
                    Status
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, status: e.target.value === "DRAFT" ? "DRAFT" : "ACTIVE" }))
                      }
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="DRAFT">Draft</option>
                    </select>
                  </label>
                </div>

                {/* Visual Christmas Theme Swatches */}
                <div>
                  <span className="block text-xs font-medium text-neutral-700">Christmas theme & animation</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {THEME_LIST.map((id) => {
                      const theme = THEME_CONFIGS[id];
                      const selected = form.theme === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, theme: id }))}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            selected
                              ? "border-[#B91C2C] bg-white ring-2 ring-[#B91C2C]/20"
                              : "border-neutral-200 bg-white/70 hover:bg-white"
                          }`}
                        >
                          <div className="flex gap-1">
                            {theme.swatch.map((hex) => (
                              <span
                                key={hex}
                                className="h-3.5 flex-1 rounded-sm border border-black/10"
                                style={{ background: hex }}
                              />
                            ))}
                          </div>
                          <p className="mt-2 truncate text-xs font-semibold text-neutral-900">{theme.name}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-neutral-700">
                    Stamp / badge
                    <input
                      type="text"
                      value={form.badgeText}
                      onChange={(e) => setForm((prev) => ({ ...prev, badgeText: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-medium text-neutral-700">
                    Sign-off
                    <input
                      type="text"
                      value={form.signOff}
                      onChange={(e) => setForm((prev) => ({ ...prev, signOff: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                    />
                  </label>
                </div>

                <label className="block text-xs font-medium text-neutral-700">
                  Headline *
                  <input
                    type="text"
                    required
                    value={form.headline}
                    onChange={(e) => setForm((prev) => ({ ...prev, headline: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                  />
                </label>

                <label className="block text-xs font-medium text-neutral-700">
                  Personal message *
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm leading-relaxed"
                  />
                </label>

                <label className="block text-xs font-medium text-neutral-700">
                  Secret P.S. note (hidden behind interactive wax seal)
                  <textarea
                    rows={2}
                    value={form.psNote}
                    placeholder="Optional little extra message they tap a wax seal to break open…"
                    onChange={(e) => setForm((prev) => ({ ...prev, psNote: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                  />
                </label>

                {/* Optional Highlight Bullets */}
                <div className="rounded-xl border border-neutral-200 bg-white p-3">
                  <span className="text-xs font-medium text-neutral-700">
                    Highlight bullets (optional — up to 8, great for roommates/clients)
                  </span>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={highlightDraft}
                      placeholder="e.g. Survived 12 months without killing the stove"
                      onChange={(e) => setHighlightDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && highlightDraft.trim()) {
                          e.preventDefault();
                          setForm((prev) => ({
                            ...prev,
                            highlights: [...prev.highlights, highlightDraft.trim()].slice(0, 8),
                          }));
                          setHighlightDraft("");
                        }
                      }}
                      className="flex-1 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!highlightDraft.trim()) return;
                        setForm((prev) => ({
                          ...prev,
                          highlights: [...prev.highlights, highlightDraft.trim()].slice(0, 8),
                        }));
                        setHighlightDraft("");
                      }}
                      className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium hover:bg-neutral-50"
                    >
                      Add
                    </button>
                  </div>
                  {form.highlights.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {form.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-2.5 py-1.5 text-xs">
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                highlights: prev.highlights.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove highlight"
                            className="text-neutral-400 hover:text-red-600"
                          >
                            <X size={13} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Optional Keepsake Photos (Cloudinary) */}
                <div className="rounded-xl border border-neutral-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-neutral-700">
                      Keepsake polaroid photos (optional, max 5)
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-medium hover:bg-neutral-50">
                      {uploading ? <LoaderCircle size={13} className="animate-spin" /> : <ImagePlus size={13} />}
                      {uploading ? "Uploading…" : "Upload photo"}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => void handlePhotoUpload(e)} disabled={uploading} />
                    </label>
                  </div>
                  {form.photos.length > 0 && (
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {form.photos.map((photo, idx) => (
                        <div key={`${photo.url}-${idx}`} className="flex items-center gap-2 rounded-lg border border-neutral-200 p-1.5">
                          <img src={photo.url} alt="" className="h-11 w-11 rounded object-cover" />
                          <input
                            type="text"
                            value={photo.caption || ""}
                            placeholder="Polaroid caption…"
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                photos: prev.photos.map((p, i) => (i === idx ? { ...p, caption: e.target.value } : p)),
                              }))
                            }
                            className="min-w-0 flex-1 rounded border border-neutral-200 px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }))
                            }
                            aria-label="Remove photo"
                            className="p-1 text-neutral-400 hover:text-red-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* CTA & Toggles */}
                <div className="grid gap-3 rounded-xl border border-neutral-200 bg-white p-3 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-neutral-700">
                    Action button
                    <select
                      value={form.ctaMode}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, ctaMode: e.target.value as FormCard["ctaMode"] }))
                      }
                      className="mt-1 w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs"
                    >
                      <option value="default">Default (Send a note back)</option>
                      <option value="custom">Custom button</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </label>
                  <div className="flex flex-col justify-center gap-1.5 text-xs text-neutral-700">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.showPortfolioLinks}
                        onChange={(e) => setForm((prev) => ({ ...prev, showPortfolioLinks: e.target.checked }))}
                      />
                      Show portfolio links footer
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.allowSound}
                        onChange={(e) => setForm((prev) => ({ ...prev, allowSound: e.target.checked }))}
                      />
                      Show music-box sound toggle
                    </label>
                  </div>
                  {form.ctaMode === "custom" && (
                    <>
                      <input
                        type="text"
                        placeholder="Button label"
                        value={form.ctaLabel}
                        onChange={(e) => setForm((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                        className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="https://... or /design"
                        value={form.ctaUrl}
                        onChange={(e) => setForm((prev) => ({ ...prev, ctaUrl: e.target.value }))}
                        className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs"
                      />
                    </>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-full bg-[#173F2B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#B91C2C] disabled:opacity-60"
                  >
                    {saving ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />}
                    {editingId ? "Save changes" : "Create card"}
                  </button>
                </div>
              </form>

              {/* Right Live Interactive Preview */}
              <div
                className={`border-t border-neutral-200 bg-neutral-900/5 p-3 lg:block lg:border-l lg:border-t-0 ${
                  mobileEditorPane === "form" ? "hidden" : "block"
                }`}
              >
                <div className="h-full min-h-[580px]">
                  <HolidayGiftExperience
                    key={`${form.theme}-${form.displayName}`}
                    card={previewCard}
                    year={settings.year}
                    embedded
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
