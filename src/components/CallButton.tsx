"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { SITE } from "@/lib/site";

export default function CallButton() {
  const [open, setOpen] = useState(false);
  const c = useTranslations("Common");

  return (
    <div className="floating fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-3.5 z-[60] lg:hidden">
      {open && (
        <div
          role="menu"
          className="mb-2 flex flex-col border border-hair bg-graphite shadow-lg"
        >
          {SITE.phones.map((p) => (
            <a
              key={p.href}
              href={p.href}
              role="menuitem"
              className="px-5 py-3 text-sm text-paper hover:text-gold"
            >
              {p.label}
            </a>
          ))}
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="ml-auto flex min-h-12 items-center bg-gold px-[22px] text-xs font-semibold uppercase tracking-[0.2em] text-ink shadow-lg"
      >
        {open ? c("close") : c("call")}
      </button>
    </div>
  );
}