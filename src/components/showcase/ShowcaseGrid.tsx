
"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useSwipe } from "@/lib/use-swipe";
import type { ShowcaseEntry } from "@/lib/public-showcase";

export type ShowcaseItem = ShowcaseEntry & { categoryLabel: string };

type Labels = {
  all: string;
  filter: string;
  typeFilter: string;
  photos: string;
  videos: string;
  video: string;
  empty: string;
  noMatch: string;
  showMore: string;
  dialog: string;
  close: string;
  prev: string;
  next: string;
  noThumb: string;
};

const PAGE = 12;

export default function ShowcaseGrid({
  items,
  labels,
}: {
  items: ShowcaseItem[];
  labels: Labels;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [cat, setCat] = useState("all");
  const [type, setType] = useState<"all" | "photo" | "video">("all");
  const [visible, setVisible] = useState(PAGE);
  const [active, setActive] = useState<number | null>(null);

  const categories = Array.from(
    new Map(items.map((i) => [i.category, i.categoryLabel])).entries(),
  );
  const hasPhotos = items.some((i) => i.kind === "photo");
  const hasVideos = items.some((i) => i.kind === "video");

  const filtered = items.filter(
    (i) =>
      (cat === "all" || i.category === cat) &&
      (type === "all" || i.kind === type),
  );
  const current = active !== null ? filtered[active] : null;

  const go = (d: number) =>
    setActive((i) =>
      i === null ? i : (i + d + filtered.length) % filtered.length,
    );

  const swipe = useSwipe(() => go(1), () => go(-1));

  const chip = (on: boolean) =>
    `min-h-11 px-5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
      on
        ? "bg-gold text-ink"
        : "border border-hair text-soft hover:border-gold hover:text-gold"
    }`;
  const navBtn =
    "absolute flex h-12 w-12 items-center justify-center border border-hair bg-ink/80 text-xl text-paper hover:border-gold hover:text-gold";

  if (items.length === 0) {
    return <p className="border border-hair p-8 text-soft">{labels.empty}</p>;
  }

  return (
    <div>
      <div className="mb-10 space-y-4">
        {categories.length > 1 && (
          <div role="group" aria-label={labels.filter} className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={cat === "all"}
              onClick={() => {
                setCat("all");
                setVisible(PAGE);
              }}
              className={chip(cat === "all")}
            >
              {labels.all}
            </button>
            {categories.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={cat === value}
                onClick={() => {
                  setCat(value);
                  setVisible(PAGE);
                }}
                className={chip(cat === value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {hasPhotos && hasVideos && (
          <div role="group" aria-label={labels.typeFilter} className="flex flex-wrap gap-2">
            {(
              [
                ["all", labels.all],
                ["photo", labels.photos],
                ["video", labels.videos],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={type === value}
                onClick={() => {
                  setType(value);
                  setVisible(PAGE);
                }}
                className={chip(type === value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="border border-hair p-8 text-soft">{labels.noMatch}</p>
      ) : (
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, visible).map((it, n) => (
            <li key={it.id}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  setActive(n);
                  dialogRef.current?.showModal();
                }}
                className="group block w-full text-left"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
                  {it.thumb ? (
                    <Image
                      src={it.thumb}
                      alt=""
                      fill
                      unoptimized={it.thumbExternal}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-full items-center justify-center font-serif text-5xl text-deep"
                    >
                      B
                    </div>
                  )}

                  {it.kind === "video" && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold bg-ink/80 text-xl text-gold"
                      >
                        ▶
                      </span>
                      <span className="absolute left-3 top-3 bg-ink/85 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-paper">
                        {labels.video}
                      </span>
                    </>
                  )}
                </div>

                <p className="mb-1 mt-4 text-xs font-medium uppercase tracking-[0.22em] text-gold">
                  {it.categoryLabel}
                </p>
                <h3 className="text-[1.6rem] leading-tight">{it.title}</h3>
                {it.caption && (
                  <p className="mt-2 line-clamp-2 text-sm text-soft">
                    {it.caption}
                  </p>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {visible < filtered.length && (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE)}
            className="min-h-12 border border-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:bg-gold hover:text-ink"
          >
            {labels.showMore}
          </button>
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={labels.dialog}
        onClose={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        className="m-auto h-[92dvh] w-[96vw] max-w-none border border-hair bg-ink p-0 backdrop:bg-black/85"
      >
        {current && (
          <div className="flex h-full flex-col">
            <div
              {...(current.kind === "video" ? {} : swipe)}
              className={`relative min-h-0 flex-1 bg-black ${
                current.kind === "video" ? "" : "touch-pan-y"
              }`}
            >
              {current.kind === "video" && current.embed ? (
                <iframe
                  src={current.embed}
                  title={current.title}
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="absolute inset-0 h-full w-full border-0"
                />
              ) : current.thumb ? (
                <Image
                  src={current.thumb}
                  alt={current.alt}
                  fill
                  sizes="96vw"
                  unoptimized={current.thumbExternal}
                  className="object-contain"
                />
              ) : (
                <p className="p-6 text-soft">{labels.noThumb}</p>
              )}

              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label={labels.close}
                className={`${navBtn} right-3 top-3`}
              >
                ✕
              </button>
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label={labels.prev}
                    className={`${navBtn} left-3 top-1/2 -translate-y-1/2`}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label={labels.next}
                    className={`${navBtn} right-3 top-1/2 -translate-y-1/2`}
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-hair p-4">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                {current.categoryLabel}
              </p>
              <h2 className="text-[1.5rem] leading-tight">{current.title}</h2>
              {current.caption && (
                <p className="mt-1 text-sm text-soft">{current.caption}</p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
