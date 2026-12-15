"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-hair bg-ink">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3 lg:px-12 lg:py-4">
          <Link
            href="/"
            aria-label="Basilea Impressions home"
            onClick={() => setOpen(false)}
            className="block"
          >
            <b className="block font-serif text-2xl font-semibold leading-none tracking-[0.06em] text-gold">
              BASILEA
            </b>
            <i className="mt-1 block text-[9px] not-italic tracking-[0.5em] text-silver">
              IMPRESSIONS
            </i>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {NAV.filter((n) => n.desktop).map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#e8e4da] transition-colors hover:text-gold"
              >
                {n.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="hidden min-h-12 items-center bg-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873] xl:inline-flex"
            >
              Start a project
            </Link>
          </nav>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
            className="min-h-11 border border-gold px-[18px] text-xs font-semibold uppercase tracking-[0.2em] text-gold lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col overflow-auto bg-ink px-6 pb-10 pt-24 transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0 visible" : "invisible translate-x-full"
        }`}
      >
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className="border-b border-hair py-3 font-serif text-[2rem] font-medium"
          >
            {n.label}
          </Link>
        ))}
      </div>
    </>
  );
}
