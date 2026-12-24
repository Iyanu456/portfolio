"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HolidayPhoto } from "@/lib/christmas-types";

const ROTATIONS = [-4, 3, -2, 5, -3];

export default function HolidayPhotoStack({ photos }: { photos: HolidayPhoto[] }) {
  const [active, setActive] = useState(0);
  if (!photos.length) return null;

  const total = photos.length;
  const next = () => setActive((prev) => (prev + 1) % total);
  const prev = () => setActive((prev) => (prev - 1 + total) % total);

  return (
    <div className="my-6 flex flex-col items-center gap-3">
      <div
        className="holiday-polaroid-deck"
        role="region"
        aria-label="Keepsake photos"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next();
          if (e.key === "ArrowLeft") prev();
        }}
      >
        {photos.map((photo, index) => {
          const offset = (index - active + total) % total;
          const isFront = offset === 0;
          const zIndex = total - offset;
          const rotate = isFront ? -1 : ROTATIONS[index % ROTATIONS.length];
          const translateX = isFront ? 0 : offset * 7;
          const translateY = isFront ? 0 : offset * 5;
          const scale = isFront ? 1 : Math.max(0.88, 1 - offset * 0.045);

          return (
            <button
              key={`${photo.url}-${index}`}
              type="button"
              onClick={next}
              aria-label={isFront && total > 1 ? "Show next photo" : `View photo ${index + 1}`}
              className="holiday-polaroid-card text-left"
              style={{
                zIndex,
                opacity: offset > 2 ? 0 : 1,
                transform: `translate(${translateX}px, ${translateY}px) rotate(${rotate}deg) scale(${scale})`,
              }}
            >
              <span className="holiday-polaroid-tape" aria-hidden="true" />
              <div className="relative h-full w-full overflow-hidden rounded-[4px] bg-stone-200">
                <img
                  src={photo.url}
                  alt={photo.caption || `Keepsake photo ${index + 1}`}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="holiday-script absolute bottom-2 left-3 right-3 truncate text-center text-lg leading-tight text-stone-700">
                {photo.caption || (total > 1 ? `${index + 1} of ${total}` : "Merry Christmas")}
              </p>
            </button>
          );
        })}
      </div>

      {total > 1 && (
        <div className="flex items-center gap-3 text-xs opacity-80">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous photo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/25 transition hover:bg-current/10"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="tabular-nums">
            {active + 1} / {total} · Tap photo
          </span>
          <button
            type="button"
            onClick={next}
            aria-label="Next photo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/25 transition hover:bg-current/10"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
