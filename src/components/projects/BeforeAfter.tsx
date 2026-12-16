"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProjectImage } from "@/lib/public-projects";

export default function BeforeAfter({
  before,
  after,
  labels,
}: {
  before: ProjectImage;
  after: ProjectImage;
  labels: { before: string; after: string; slider: string };
}) {
  const [pos, setPos] = useState(50);
  const sizes = "(min-width: 1024px) 960px, 100vw";

  const tag =
    "absolute top-3 bg-ink/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-paper";

  return (
    <div className="relative aspect-[4/3] w-full select-none overflow-hidden bg-graphite focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold">
      <Image
        src={after.src}
        alt={after.alt}
        fill
        sizes={sizes}
        draggable={false}
        className="object-cover"
      />

      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <Image
          src={before.src}
          alt={before.alt}
          fill
          sizes={sizes}
          draggable={false}
          className="object-cover"
        />
      </div>

      <span className={`${tag} left-3`}>{labels.before}</span>
      <span className={`${tag} right-3`}>{labels.after}</span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-gold"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold bg-ink text-gold">
          ↔
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={labels.slider}
        className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}