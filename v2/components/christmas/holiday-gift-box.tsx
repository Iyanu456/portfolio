"use client";

import type { ThemeConfig } from "@/lib/christmas-types";

export default function HolidayGiftBox({
  theme,
  displayName,
  unwrapping,
  onOpen,
}: {
  theme: ThemeConfig;
  displayName: string;
  unwrapping: boolean;
  onOpen: () => void;
}) {
  const motionVariant =
    theme.id === "friends-christmas" || theme.id === "roommates-christmas"
      ? "is-playful"
      : theme.id === "parents-christmas" || theme.id === "babe-christmas"
      ? "is-gentle"
      : "";

  const boxBackground = `linear-gradient(155deg, ${theme.boxColor} 0%, ${theme.boxShade} 100%)`;
  const lidBackground = `linear-gradient(160deg, ${theme.boxColor} 0%, ${theme.boxShade} 100%)`;
  const ribbonGradient = `linear-gradient(90deg, ${theme.ribbonColor} 0%, ${theme.ribbonHighlight} 48%, ${theme.ribbonColor} 100%)`;

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={unwrapping}
      aria-label={`Open Christmas gift for ${displayName}`}
      className="holiday-gift-button"
    >
      <div className="holiday-gift-scene">
        <div
          className={`holiday-gift-box ${unwrapping ? `is-unwrapping ${motionVariant}` : ""}`}
        >
          {/* Golden light beam bursting out on unwrap */}
          <div className="holiday-light-beam" aria-hidden="true" />

          {/* Lid + sculpted satin bow */}
          <div className="holiday-gift-lid" style={{ background: lidBackground }}>
            <svg viewBox="0 0 120 60" className="holiday-gift-bow" aria-hidden="true">
              {/* Left loop */}
              <path
                d="M 58 46 C 36 10, 4 14, 14 38 C 20 50, 42 50, 58 46 Z"
                fill={theme.ribbonColor}
                stroke={theme.ribbonHighlight}
                strokeWidth="1.5"
              />
              <path
                d="M 52 44 C 36 22, 18 24, 22 36 C 26 44, 42 46, 52 44 Z"
                fill={theme.boxShade}
                opacity="0.28"
              />
              {/* Right loop */}
              <path
                d="M 62 46 C 84 10, 116 14, 106 38 C 100 50, 78 50, 62 46 Z"
                fill={theme.ribbonColor}
                stroke={theme.ribbonHighlight}
                strokeWidth="1.5"
              />
              <path
                d="M 68 44 C 84 22, 102 24, 98 36 C 94 44, 78 46, 68 44 Z"
                fill={theme.boxShade}
                opacity="0.28"
              />
              {/* Ribbon tails */}
              <path d="M 55 46 L 40 60 L 48 58 L 52 60 L 59 48 Z" fill={theme.ribbonColor} />
              <path d="M 65 46 L 80 60 L 72 58 L 68 60 L 61 48 Z" fill={theme.ribbonColor} />
              {/* Center knot */}
              <ellipse cx="60" cy="46" rx="11" ry="9" fill={theme.ribbonHighlight} stroke={theme.ribbonColor} strokeWidth="2" />
            </svg>

            <div className="holiday-gift-lid-ribbon" style={{ background: ribbonGradient }} />
          </div>

          {/* Dangling festive gift tag */}
          <div
            className="holiday-gift-tag"
            style={{ background: theme.tagPaper, color: theme.tagInk }}
          >
            <span className="block text-[9px] font-bold uppercase tracking-[0.14em] opacity-65">
              For
            </span>
            <span className="holiday-script block truncate text-[1.15rem] leading-tight">
              {displayName}
            </span>
          </div>

          {/* Wrapped box body */}
          <div className="holiday-gift-body" style={{ background: boxBackground }}>
            <div className="holiday-ribbon-h" style={{ background: ribbonGradient }} />
            <div className="holiday-ribbon-v" style={{ background: ribbonGradient }} />
            {/* Decorative tiny gold snowflake/star crest on box front */}
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[52%] h-5 w-5 -translate-x-1/2 -translate-y-1/2 opacity-85"
            >
              <path
                d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z"
                fill={theme.boxColor}
              />
            </svg>
          </div>

          <div className="holiday-gift-shadow" aria-hidden="true" />
        </div>
      </div>
    </button>
  );
}
