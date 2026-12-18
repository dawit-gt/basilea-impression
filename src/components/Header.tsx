"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { NAV } from "@/lib/site";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = useTranslations("Nav");
  const c = useTranslations("Common");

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

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b border-hair transition-all duration-300 ${
          scrolled
            ? "bg-ink/85 shadow-[0_10px_30px_rgba(0,0,0,0.4)] backdrop-blur-md"
            : "bg-ink"
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 transition-all duration-300 lg:px-12 ${
            scrolled ? "py-2 lg:py-2.5" : "py-3 lg:py-4"
          }`}
        >
          <Link
            href="/"
            aria-label="Basilea Impressions"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3"
          >
            <Image
              src="/brand/logo-symbol.png"
              alt=""
              width={310}
              height={240}
              priority
              className="h-9 w-auto"
            />
            <span className="block">
              <b className="block font-serif text-2xl font-semibold leading-none tracking-[0.06em] text-gold">
                BASILEA
              </b>
              <i className="mt-1 block text-[9px] not-italic tracking-[0.5em] text-silver">
                IMPRESSIONS
              </i>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {NAV.filter((n) => n.desktop).map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#e8e4da] transition-colors hover:text-gold"
              >
                {nav(n.key)}
              </Link>
            ))}
            <Link
              href="/contact"
              className="btn-shine hidden min-h-12 items-center bg-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873] xl:inline-flex"
            >
              {c("startProject")}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
              className="min-h-11 border border-gold px-[18px] text-xs font-semibold uppercase tracking-[0.2em] text-gold lg:hidden"
            >
              {open ? c("close") : c("menu")}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col overflow-auto bg-ink px-6 pb-10 pt-24 transition-transform duration-300 lg:hidden ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        {NAV.map((n, i) => (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            style={{ transitionDelay: open ? `${150 + i * 55}ms` : "0ms" }}
            className={`border-b border-hair py-3 font-serif text-[2rem] font-medium transition-all duration-500 ${
              open ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
            }`}
          >
            {nav(n.key)}
          </Link>
        ))}
      </div>
    </>
  );
}