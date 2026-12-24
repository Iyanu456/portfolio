"use client";

import type { ThemeConfig } from "@/lib/christmas-types";

export default function HolidayGarlands({ theme }: { theme: ThemeConfig }) {
  const bulbX = [70, 175, 285, 395, 505, 615, 725, 835, 945, 1055, 1165, 1275, 1370];
  const getBulbY = (x: number) => {
    // Follow two gentle scalloped festoon arcs across 1440px width
    if (x <= 720) {
      const t = x / 720;
      return 18 + Math.sin(t * Math.PI) * 34;
    }
    const t = (x - 720) / 720;
    return 18 + Math.sin(t * Math.PI) * 34;
  };

  const isGlobe = theme.garlandMode === "globe-lights";
  const isBauble = theme.garlandMode === "baubles";
  const isMarquee = theme.garlandMode === "marquee";

  return (
    <>
      {/* Overhead twinkling Christmas string lights */}
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="holiday-garland-top"
      >
        <path
          d="M 0 18 Q 360 84 720 18 Q 1080 84 1440 18"
          fill="none"
          stroke={theme.garlandMode === "wreath" ? "rgba(75, 52, 26, 0.45)" : "rgba(255, 232, 184, 0.34)"}
          strokeWidth="2.4"
        />
        {bulbX.map((x, idx) => {
          const y = getBulbY(x);
          const color = theme.bulbColors[idx % theme.bulbColors.length];
          const delay = `${(idx * 0.27) % 2.4}s`;
          const radius = isGlobe ? 9.5 : isBauble ? 10 : isMarquee ? 6.5 : 7;
          return (
            <g key={x}>
              <line x1={x} y1={y} x2={x} y2={y + 8} stroke="rgba(255, 235, 200, 0.4)" strokeWidth="1.6" />
              <rect x={x - 3.5} y={y + 6} width="7" height="5" rx="1.5" fill="#2c241d" />
              {/* Soft outer light halo (pure radial circle, zero expensive SVG blur filters) */}
              <circle
                cx={x}
                cy={y + 11 + radius}
                r={radius * 2.7}
                fill={color}
                opacity="0.22"
                className="holiday-bulb-halo"
                style={{ animationDelay: delay }}
              />
              {isBauble && idx % 2 === 1 ? (
                <circle
                  cx={x}
                  cy={y + 11 + radius}
                  r={radius}
                  fill={color}
                  className="holiday-bulb"
                  style={{ animationDelay: delay }}
                />
              ) : (
                <ellipse
                  cx={x}
                  cy={y + 11 + radius}
                  rx={isGlobe ? radius : radius * 0.8}
                  ry={radius}
                  fill={color}
                  className="holiday-bulb"
                  style={{ animationDelay: delay }}
                />
              )}
              <circle cx={x - radius * 0.28} cy={y + 8 + radius} r={Math.max(1.5, radius * 0.24)} fill="#fff" opacity="0.72" />
            </g>
          );
        })}
      </svg>

      {/* Bottom corner evergreen pine & festive berry/mistletoe sprigs */}
      {(["left", "right"] as const).map((side) => (
        <svg
          key={side}
          viewBox="0 0 220 150"
          aria-hidden="true"
          className={`holiday-corner-sprig holiday-corner-sprig--${side}`}
        >
          {/* Pine branch silhouette */}
          <path
            d="M -4 148 Q 52 110 124 88 Q 165 76 196 58"
            fill="none"
            stroke="#163b26"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 10 144 Q 40 94 74 52"
            fill="none"
            stroke="#1d4d31"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Stylized holly/pine leaves */}
          <ellipse cx="48" cy="116" rx="28" ry="11" transform="rotate(-38 48 116)" fill={theme.garlandMode === "mistletoe" ? "#264d36" : "#1f5a38"} />
          <ellipse cx="86" cy="96" rx="30" ry="11" transform="rotate(-18 86 96)" fill={theme.garlandMode === "mistletoe" ? "#315f44" : "#276a43"} />
          <ellipse cx="128" cy="82" rx="26" ry="9" transform="rotate(-28 128 82)" fill="#1b4d30" />
          <ellipse cx="52" cy="78" rx="24" ry="9" transform="rotate(-62 52 78)" fill="#2a7248" />
          <ellipse cx="94" cy="128" rx="26" ry="10" transform="rotate(-8 94 128)" fill="#18472c" />
          {/* Winter berries / pearl mistletoe */}
          {theme.garlandMode === "mistletoe" ? (
            <>
              <circle cx="72" cy="108" r="6" fill="#fff3ea" />
              <circle cx="84" cy="114" r="5" fill="#f7d5c0" />
              <circle cx="77" cy="98" r="4.5" fill="#ffe7da" />
            </>
          ) : (
            <>
              <circle cx="70" cy="108" r="6.5" fill={theme.accentColor === "#e9c46a" ? "#e9c46a" : "#cf2235"} />
              <circle cx="83" cy="115" r="5.5" fill={theme.accentColor === "#e9c46a" ? "#f5db95" : "#e63946"} />
              <circle cx="78" cy="99" r="5" fill={theme.accentColor === "#e9c46a" ? "#d4a039" : "#b01829"} />
              <circle cx="68" cy="106" r="1.8" fill="#fff" opacity="0.65" />
            </>
          )}
          {/* Tiny gold bauble accent */}
          <circle cx="136" cy="104" r="9" fill={theme.ribbonColor} />
          <circle cx="133" cy="101" r="2.6" fill="#fff" opacity="0.6" />
        </svg>
      ))}
    </>
  );
}
