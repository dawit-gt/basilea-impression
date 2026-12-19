
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { SiteImage } from "@/lib/public-site-images";
import { useSwipe } from "@/lib/use-swipe";

type Labels = {
  label: string;
  prev: string;
  next: string;
  pause: string;
  play: string;
  goTo: string;
};

const ctl =
  "flex h-11 w-11 items-center justify-center border border-hair text-sm text-paper transition-colors hover:border-gold hover:text-gold";

export default function HeroSlider({
  images,
  labels,
}: {
  images: SiteImage[];
  labels: Labels;
}) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);

  const count = images.length;
  const running = count > 1 && !userPaused && !engaged;

  useEffect(() => {
    if (!running) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % count),
      6000,
    );
    return () => window.clearInterval(id);
  }, [running, count]);

  const go = (n: number) => setIndex((n + count) % count);
  const swipe = useSwipe(
    () => go(index + 1),
    () => go(index - 1),
  );

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={labels.label}
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setEngaged(false);
      }}
    >
      <div
        {...swipe}
        aria-live={running ? "off" : "polite"}
        className="relative aspect-[4/3] w-full touch-pan-y overflow-hidden border border-gold/60 bg-graphite sm:aspect-[4/5] lg:max-h-[70vh]"
      >
        {images.map((img, n) => (
          <div
            key={img.src}
            aria-hidden={n !== index}
            className={`absolute inset-0 transition-opacity duration-700 ${
              n === index ? "kenburns opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={img.src}
              alt={n === index ? img.alt : ""}
              fill
              priority={n === 0}
              draggable={false}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label={labels.prev} className={`${ctl} hidden sm:flex`}>
              ‹
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label={labels.next} className={`${ctl} hidden sm:flex`}>
              ›
            </button>
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? labels.play : labels.pause}
              className={ctl}
            >
              {userPaused ? "▶" : "❚❚"}
            </button>
          </div>

          <div className="flex">
            {images.map((img, n) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setIndex(n)}
                aria-label={`${labels.goTo} ${n + 1}`}
                aria-current={n === index ? "true" : undefined}
                className="flex h-10 w-9 items-center justify-center"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all duration-300 ${
                    n === index ? "w-6 bg-gold" : "w-2.5 border border-gold"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
