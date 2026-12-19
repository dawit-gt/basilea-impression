"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV } from "@/lib/site";
import { useMenu } from "./MenuContext";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const nav = useTranslations("Nav");
  const c = useTranslations("Common");
  const pathname = usePathname();
  const { open, toggle, close } = useMenu();

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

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
        className={`mx-auto flex max-w-[1280px] items-center justify-between gap-2 px-4 transition-all duration-300 sm:gap-3 sm:px-5 lg:gap-4 lg:px-12 ${
          scrolled ? "py-2 lg:py-2.5" : "py-3 lg:py-4"
        }`}
      >
        <Link
          href="/"
          aria-label="Basilea Impressions"
          onClick={close}
          className="flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3"
        >
          <Image
            src="/brand/logo-symbol.png"
            alt=""
            width={310}
            height={240}
            priority
            className="h-8 w-auto shrink-0 sm:h-9"
          />
          <span className="hidden min-[360px]:block">
            <b className="block font-serif text-xl font-semibold leading-none tracking-[0.06em] text-gold sm:text-2xl">
              BASILEA
            </b>
            <i className="mt-1 hidden text-[9px] not-italic tracking-[0.5em] text-silver min-[400px]:block">
              IMPRESSIONS
            </i>
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          {NAV.filter((n) => n.desktop).map((n) => {
            const active = isActive(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-3 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-300 xl:text-xs xl:tracking-[0.2em] ${
                  active
                    ? "text-gold after:scale-x-100"
                    : "text-[#e8e4da] after:scale-x-0 hover:text-gold hover:after:scale-x-100"
                }`}
              >
                {nav(n.key)}
              </Link>
            );
          })}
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
            onClick={toggle}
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
  );
}