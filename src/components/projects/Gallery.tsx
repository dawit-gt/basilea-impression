
"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useSwipe } from "@/lib/use-swipe";
import type { ProjectImage } from "@/lib/public-projects";

export default function Gallery({
  items,
  labels,
}: {
  items: ProjectImage[];
  labels: {
    open: string;
    dialog: string;
    close: string;
    prev: string;
    next: string;
  };
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);

  const go = (d: number) =>
    setIndex((i) => (i + d + items.length) % items.length);

  const swipe = useSwipe(() => go(1), () => go(-1));

  const nav =
    "absolute flex h-12 w-12 items-center justify-center border border-hair bg-ink/80 text-xl text-paper hover:border-gold hover:text-gold";

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, n) => (
          <li key={it.src}>
            <button
              type="button"
              aria-label={`${labels.open} ${n + 1}`}
              onClick={() => {
                setIndex(n);
                ref.current?.showModal();
              }}
              className="relative block aspect-[4/3] w-full overflow-hidden bg-graphite"
            >
              <Image
                src={it.src}
                alt={it.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-300 hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={ref}
        aria-label={labels.dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        className="m-auto h-[92dvh] w-[96vw] max-w-none border border-hair bg-ink p-0 backdrop:bg-black/85"
      >
        <div {...swipe} className="relative h-full w-full touch-pan-y">
          <Image
            src={items[index].src}
            alt={items[index].alt}
            fill
            sizes="96vw"
            className="object-contain"
          />
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={labels.close}
            className={`${nav} right-3 top-3`}
          >
            ✕
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={labels.prev}
                className={`${nav} left-3 top-1/2 -translate-y-1/2`}
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={labels.next}
                className={`${nav} right-3 top-1/2 -translate-y-1/2`}
              >
                ›
              </button>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
