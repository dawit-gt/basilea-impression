"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { NAV, SITE } from "@/lib/site";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = useTranslations("Nav");
  const c = useTranslations("Common");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) document.body.dataset.menu = "open";
    else delete document.body.dataset.menu;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      delete document.body.dataset.menu;
    };
  }, [open]);

  // Close the menu if the screen becomes wide (e.g. a tablet is rotated)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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

  const bar =
    "absolute left-0 h-0.5 w-5 bg-current transition-all duration-300";

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b border-hair transition-all duration-300 ${
          open
            ? "bg-ink"
            : scrolled
              ? "bg-ink/85 shadow-[0_10px_30px_rgba(0,0,0,0.4)] backdrop-blur-md"
              : "bg-ink"
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 transition-all duration-300 max-[359px]:px-3 sm:px-5 lg:px-12 ${
            scrolled ? "py-2 lg:py-2.5" : "py-3 lg:py-4"
          }`}
        >
          <Link
            href="/"
            aria-label="Basilea Impressions"
            onClick={() => setOpen(false)}
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
          >
            <Image
              src="/brand/logo-symbol.png"
              alt=""
              width={310}
              height={240}
              priority
              className="h-8 w-auto shrink-0 sm:h-9"
            />
            <span className="block">
              <b className="block font-serif text-xl font-semibold leading-none tracking-[0.06em] text-gold sm:text-2xl">
                BASILEA
              </b>
              <i className="mt-1 hidden text-[9px] not-italic tracking-[0.5em] text-silver min-[400px]:block">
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

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? c("close") : c("menu")}
              onClick={() => setOpen(!open)}
              className="flex h-11 w-11 items-center justify-center border border-gold text-gold lg:hidden"
            >
              <span aria-hidden="true" className="relative block h-3.5 w-5">
                <span className={`${bar} ${open ? "top-[6px] rotate-45" : "top-0"}`} />
                <span
                  className={`${bar} top-[6px] ${open ? "opacity-0" : "opacity-100"}`}
                />
                <span
                  className={`${bar} ${open ? "top-[6px] -rotate-45" : "top-3"}`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-24 transition-transform duration-300 lg:hidden ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <nav aria-label="Mobile">
          {NAV.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${150 + i * 55}ms` : "0ms" }}
              className={`block border-b border-hair py-3 font-serif text-[1.75rem] font-medium transition-all duration-500 sm:text-[2rem] ${
                open ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
              }`}
            >
              {nav(n.key)}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-3 pt-8">
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="btn-shine flex min-h-12 items-center justify-center bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-ink"
          >
            {c("startProject")}
          </Link>
          <a
            href={SITE.phones[0].href}
            className="flex min-h-12 items-center justify-center border border-gold text-xs font-semibold uppercase tracking-[0.2em] text-gold"
          >
            {c("call")} {SITE.phones[0].label}
          </a>
        </div>
      </div>
    </>
  );
}