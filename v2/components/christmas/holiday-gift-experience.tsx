"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Gift,
  Heart,
  Mail,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  THEME_CONFIGS,
  type HolidayCardDTO,
} from "@/lib/christmas-types";
import HolidayCanvas from "@/components/christmas/holiday-canvas";
import HolidayGarlands from "@/components/christmas/holiday-garlands";
import HolidayGiftBox from "@/components/christmas/holiday-gift-box";
import HolidayPhotoStack from "@/components/christmas/holiday-photo-stack";
import {
  playHolidaySealPop,
  playHolidayUnwrapChime,
} from "@/components/christmas/holiday-audio";

type Phase = "sealed" | "unwrapping" | "revealed";

function FestiveCrest({ themeId, accent }: { themeId: HolidayCardDTO["theme"]; accent: string }) {
  if (themeId === "babe-christmas") {
    return (
      <div className="mx-auto mb-3 flex items-center justify-center gap-2" aria-hidden="true">
        <span className="h-px w-8 bg-current opacity-30" />
        <Heart size={18} fill={accent} color={accent} />
        <span className="h-px w-8 bg-current opacity-30" />
      </div>
    );
  }
  return (
    <div className="mx-auto mb-3 flex items-center justify-center gap-2" aria-hidden="true">
      <span className="h-px w-8 bg-current opacity-25" />
      <svg viewBox="0 0 36 24" className="h-5 w-8">
        <ellipse cx="11" cy="12" rx="8" ry="4.5" transform="rotate(-24 11 12)" fill="#245d3a" />
        <ellipse cx="25" cy="12" rx="8" ry="4.5" transform="rotate(24 25 12)" fill="#245d3a" />
        <circle cx="18" cy="13" r="3.4" fill={accent} />
        <circle cx="15" cy="10.2" r="2.6" fill={accent} opacity="0.88" />
        <circle cx="21" cy="10.2" r="2.6" fill={accent} opacity="0.88" />
      </svg>
      <span className="h-px w-8 bg-current opacity-25" />
    </div>
  );
}

export default function HolidayGiftExperience({
  card,
  year,
  embedded = false,
}: {
  card: HolidayCardDTO;
  year: string;
  embedded?: boolean;
}) {
  const theme = THEME_CONFIGS[card.theme] || THEME_CONFIGS["classic-christmas"];
  const [phase, setPhase] = useState<Phase>("sealed");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [psOpened, setPsOpened] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const unwrapTimerRef = useRef<number | null>(null);
  const openSentRef = useRef(false);
  const unwrapSentRef = useRef(false);

  const shouldTrack = !embedded && !card.isPreview && !card.isFallback && Boolean(card.slug) && card.slug !== "christmas";

  useEffect(() => {
    if (!shouldTrack || openSentRef.current) return;
    openSentRef.current = true;
    void fetch("/api/christmas/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: card.slug, event: "open" }),
      keepalive: true,
    }).catch(() => undefined);
  }, [shouldTrack, card.slug]);

  useEffect(() => {
    return () => {
      if (unwrapTimerRef.current) window.clearTimeout(unwrapTimerRef.current);
    };
  }, []);

  function handleOpen() {
    if (phase !== "sealed") return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (soundEnabled && card.allowSound) {
      playHolidayUnwrapChime();
    }

    if (shouldTrack && !unwrapSentRef.current) {
      unwrapSentRef.current = true;
      void fetch("/api/christmas/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: card.slug, event: "unwrap" }),
        keepalive: true,
      }).catch(() => undefined);
    }

    if (reduced) {
      setPhase("revealed");
      return;
    }

    setPhase("unwrapping");
    // Trigger celebration burst right as lid lifts off
    window.setTimeout(() => setBurstKey((k) => k + 1), 320);

    const delay = theme.id === "parents-christmas" || theme.id === "babe-christmas" ? 1150 : 1020;
    unwrapTimerRef.current = window.setTimeout(() => {
      setPhase("revealed");
    }, delay);
  }

  function handleReplay() {
    if (unwrapTimerRef.current) window.clearTimeout(unwrapTimerRef.current);
    setPsOpened(false);
    setPhase("sealed");
  }

  function handlePsOpen() {
    setPsOpened(true);
    if (soundEnabled && card.allowSound) {
      playHolidaySealPop();
    }
  }

  const paragraphs = card.message
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const isClientCard = card.group === "client" || theme.id === "clients-christmas";

  return (
    <div
      className={`holiday-stage holiday-theme-${theme.id} ${embedded ? "holiday-stage--embedded" : ""}`}
    >
      {/* Ambient hearth glow + halo */}
      <div className="holiday-hearth-glow" aria-hidden="true" />
      <div className="holiday-halo" aria-hidden="true" />

      {/* Decorative top string lights & corner pine/holly garlands */}
      <HolidayGarlands theme={theme} />

      {/* Lightweight adaptive snow / star / confetti burst canvas */}
      <HolidayCanvas mode={theme.particleMode} burstKey={burstKey} embedded={embedded} />

      {/* Minimal top festive bar */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5">
        <span className="holiday-pill pointer-events-auto">
          <Sparkles size={13} />
          <span className="tracking-wide">Christmas {year}</span>
          {card.isPreview && (
            <span className="ml-1 rounded-full bg-amber-300/90 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-900">
              Preview
            </span>
          )}
        </span>

        {card.allowSound && (
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label={soundEnabled ? "Mute holiday chime" : "Enable holiday chime"}
            aria-pressed={soundEnabled}
            className="holiday-pill pointer-events-auto"
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span className="hidden sm:inline">{soundEnabled ? "Chime on" : "Sound off"}</span>
          </button>
        )}
      </div>

      {/* Main Centered Experience */}
      <div className="relative z-[5] flex w-full max-w-3xl flex-col items-center justify-center pt-10 sm:pt-12">
        {phase !== "revealed" ? (
          <div className="flex flex-col items-center text-center">
            <p
              className="holiday-script text-[clamp(2.3rem,7vw,3.8rem)] leading-none"
              style={{ color: "var(--h-gold)" }}
            >
              Merry Christmas
            </p>
            <h1 className="holiday-display mt-2 text-balance text-[clamp(1.6rem,4.4vw,2.5rem)] font-semibold tracking-tight">
              A gift is waiting for {card.displayName}
            </h1>
            <p
              className="mt-2 max-w-md text-sm leading-relaxed sm:text-[0.98rem]"
              style={{ color: "var(--h-muted)" }}
            >
              Iyanu left a little holiday surprise inside this box just for you.
            </p>

            <div className="mt-5 sm:mt-7">
              <HolidayGiftBox
                theme={theme}
                displayName={card.displayName}
                unwrapping={phase === "unwrapping"}
                onOpen={handleOpen}
              />
            </div>

            <button
              type="button"
              onClick={handleOpen}
              disabled={phase === "unwrapping"}
              className="holiday-unwrap-cta mt-7"
            >
              <Gift size={18} />
              {phase === "unwrapping" ? "Opening your gift…" : theme.unwrapLabel}
            </button>
          </div>
        ) : (
          <div className="holiday-card-shell">
            <article className="holiday-card text-center">
              <FestiveCrest themeId={theme.id} accent={theme.accentColor} />

              {card.badgeText && (
                <p
                  className="holiday-stagger inline-block rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em]"
                  style={{
                    borderColor: "var(--h-card-border)",
                    color: theme.isLightCard ? theme.accentColor : "var(--h-gold)",
                    animationDelay: "80ms",
                  }}
                >
                  {card.badgeText}
                </p>
              )}

              <h1
                className="holiday-display holiday-stagger mt-4 text-balance text-[clamp(1.9rem,5vw,2.85rem)] font-semibold leading-[1.12] tracking-tight"
                style={{ animationDelay: "160ms" }}
              >
                {card.headline}
              </h1>

              <div
                className="holiday-stagger mx-auto mt-6 max-w-[52ch] space-y-4 text-left text-[0.97rem] leading-[1.78] sm:text-[1.03rem]"
                style={{ color: "var(--h-card-muted)", animationDelay: "260ms" }}
              >
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>

              {/* Optional Highlight Bullets (Roommate receipt / Client wins / Memories) */}
              {card.highlights.length > 0 && (
                <div
                  className="holiday-stagger mx-auto mt-7 max-w-md rounded-2xl border border-dashed p-4 text-left sm:p-5"
                  style={{
                    borderColor: "var(--h-card-border)",
                    background: theme.isLightCard ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.06)",
                    animationDelay: "340ms",
                  }}
                >
                  <p
                    className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: theme.isLightCard ? theme.accentColor : "var(--h-gold)" }}
                  >
                    {theme.highlightsHeading}
                  </p>
                  <ul className="space-y-2 text-sm leading-relaxed">
                    {card.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: theme.isLightCard ? theme.accentColor : "var(--h-gold)" }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Optional Keepsake Polaroid Photo Stack */}
              {card.photos.length > 0 && (
                <div className="holiday-stagger mt-7" style={{ animationDelay: "400ms" }}>
                  <HolidayPhotoStack photos={card.photos} />
                </div>
              )}

              {/* Optional Hidden P.S. Second Wax Seal */}
              {card.psNote && (
                <div className="holiday-stagger mt-7" style={{ animationDelay: "440ms" }}>
                  {!psOpened ? (
                    <div className="flex flex-col items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handlePsOpen}
                        className="holiday-wax-seal"
                        style={{ background: theme.sealColor }}
                        aria-label={theme.psPrompt}
                      >
                        {theme.id === "babe-christmas" ? (
                          <Heart size={22} fill="currentColor" />
                        ) : (
                          <span className="holiday-display text-sm font-bold italic tracking-tight">
                            P.S.
                          </span>
                        )}
                      </button>
                      <span className="text-xs font-medium opacity-75">{theme.psPrompt}</span>
                    </div>
                  ) : (
                    <div
                      className="holiday-ps-reveal mx-auto max-w-md rounded-2xl border p-4 text-left sm:p-5"
                      style={{
                        borderColor: "var(--h-card-border)",
                        background: theme.isLightCard ? "rgba(255,250,240,0.85)" : "rgba(255,255,255,0.08)",
                      }}
                    >
                      <p
                        className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em]"
                        style={{ color: theme.isLightCard ? theme.accentColor : "var(--h-gold)" }}
                      >
                        Secret P.S.
                      </p>
                      <p className="whitespace-pre-line text-sm leading-relaxed">{card.psNote}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Signature Sign-off */}
              <div className="holiday-stagger mt-8 border-t pt-5" style={{ borderColor: "var(--h-card-border)", animationDelay: "500ms" }}>
                <p
                  className="holiday-script text-[clamp(2rem,5.5vw,2.6rem)] leading-tight"
                  style={{ color: theme.isLightCard ? theme.accentColor : "var(--h-gold)" }}
                >
                  {card.signOff}
                </p>
              </div>
            </article>

            {/* Controls & Tasteful Portfolio Bridge */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button type="button" onClick={handleReplay} className="holiday-pill">
                <RotateCcw size={13} /> Replay gift
              </button>

              {card.ctaMode === "custom" && card.ctaLabel && card.ctaUrl && (
                <a
                  href={card.ctaUrl}
                  target={card.ctaUrl.startsWith("http") ? "_blank" : undefined}
                  rel={card.ctaUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="holiday-pill"
                >
                  {card.ctaLabel} <ArrowUpRight size={13} />
                </a>
              )}

              {card.ctaMode === "default" && (
                <Link href="/contact" className="holiday-pill">
                  <Mail size={13} /> Send a note back
                </Link>
              )}
            </div>

            {card.showPortfolioLinks && (
              <div className="mt-6 flex flex-col items-center gap-2 text-center">
                <p className="text-[11px] uppercase tracking-[0.15em]" style={{ color: "var(--h-muted)" }}>
                  {isClientCard ? "Thank you for a wonderful year" : "From Iyanu's corner of the web"}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium">
                  <Link href="/" className="underline decoration-current/40 underline-offset-4 transition hover:opacity-100 opacity-85">
                    Portfolio Home
                  </Link>
                  <Link href="/design" className="underline decoration-current/40 underline-offset-4 transition hover:opacity-100 opacity-85">
                    Design Work
                  </Link>
                  <Link href="/shelf" className="underline decoration-current/40 underline-offset-4 transition hover:opacity-100 opacity-85">
                    The Shelf
                  </Link>
                  {isClientCard && (
                    <Link href="/contact" className="underline decoration-current/40 underline-offset-4 transition hover:opacity-100 opacity-85">
                      Start a 2027 project
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
