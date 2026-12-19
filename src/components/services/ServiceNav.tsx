"use client";

import { useEffect, useState } from "react";

export default function ServiceNav({
  items,
  label,
}: {
  items: { id: string; label: string }[];
  label: string;
}) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav
      aria-label={label}
      className="sticky top-[63px] z-40 border-y border-hair bg-graphite lg:top-[67px] xl:top-[69px]"
    >
      <ul className="mx-auto flex max-w-[1280px] gap-x-8 overflow-x-auto px-5 lg:px-12">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "true" : undefined}
              className={`block border-b-2 py-4 text-xs font-medium uppercase tracking-[0.2em] transition-colors focus-visible:outline-offset-[-4px] ${
                active === i.id
                  ? "border-gold text-gold"
                  : "border-transparent text-soft hover:text-gold"
              }`}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}