"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV, SITE } from "@/lib/site";

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const ICON = {
  home: (
    <Icon>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v9.5h13V10" />
    </Icon>
  ),
  projects: (
    <Icon>
      <rect x="3.5" y="3.5" width="7" height="7" />
      <rect x="13.5" y="3.5" width="7" height="7" />
      <rect x="3.5" y="13.5" width="7" height="7" />
      <rect x="13.5" y="13.5" width="7" height="7" />
    </Icon>
  ),
  showcase: (
    <Icon>
      <rect x="3" y="4.5" width="18" height="15" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M3 17l5.5-5 4 3.5 3-2.5L21 17" />
    </Icon>
  ),
  call: (
    <Icon>
      <path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" />
    </Icon>
  ),
  menu: (
    <Icon>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  ),
  close: (
    <Icon>
      <path d="M5 5l14 14M19 5 5 19" />
    </Icon>
  ),
};

const tab =
  "relative flex min-h-[56px] w-full flex-col items-center justify-center gap-1 px-1 text-xs font-medium transition-colors";
const mark =
  "before:absolute before:inset-x-5 before:top-0 before:h-0.5 before:bg-gold";

export default function MobileNav() {
  const nav = useTranslations("Nav");
  const c = useTranslations("Common");
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const startY = useRef<number | null>(null);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  // A tiny vibration on Android; ignored where unsupported
  const buzz = () => {
    try {
      navigator.vibrate?.(8);
    } catch {}
  };

  // Lock page scroll while the menu or the sheet is open
  useEffect(() => {
    document.body.style.overflow = menuOpen || sheetOpen ? "hidden" : "";
    if (menuOpen) document.body.dataset.menu = "open";
    else delete document.body.dataset.menu;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      delete document.body.dataset.menu;
    };
  }, [menuOpen, sheetOpen]);

  // Close the menu if the screen becomes wide (a tablet is rotated)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) setMenuOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Hide the bar while the on-screen keyboard is in use
  useEffect(() => {
    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    const on = (e: FocusEvent) => {
      if (isField(e.target)) document.body.dataset.typing = "1";
    };
    const off = () => {
      delete document.body.dataset.typing;
    };
    document.addEventListener("focusin", on);
    document.addEventListener("focusout", off);
    return () => {
      document.removeEventListener("focusin", on);
      document.removeEventListener("focusout", off);
      delete document.body.dataset.typing;
    };
  }, []);

  function openSheet() {
    buzz();
    setMenuOpen(false);
    setSheetOpen(true);
    sheetRef.current?.showModal();
  }

  const goTab = () => {
    buzz();
    setMenuOpen(false);
  };

  return (
    <>
      {/* Full-screen menu (the header above it stays visible) */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-ink px-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-24 transition-[transform,visibility] duration-300 lg:hidden ${
          menuOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <nav aria-label={c("menu")}>
          {NAV.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMenuOpen(false)}
              aria-current={isActive(n.href) ? "page" : undefined}
              style={{ transitionDelay: menuOpen ? `${120 + i * 50}ms` : "0ms" }}
              className={`block border-b border-hair py-3 font-serif text-[1.75rem] font-medium transition-all duration-500 sm:text-[2rem] ${
                isActive(n.href) ? "text-gold" : ""
              } ${menuOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
            >
              {nav(n.key)}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-4 pt-8">
          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="btn-shine flex min-h-12 items-center justify-center bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-ink"
          >
            {c("startProject")}
          </Link>
          <div className="flex flex-wrap gap-x-6 text-sm text-silver">
            <a href={SITE.whatsapp} className="flex min-h-11 items-center">WhatsApp</a>
            <a href={SITE.telegram} className="flex min-h-11 items-center">Telegram</a>
            <a href={SITE.instagram} className="flex min-h-11 items-center">Instagram</a>
            <a href={SITE.tiktok} className="flex min-h-11 items-center">TikTok</a>
          </div>
        </div>
      </div>

      {/* Bottom tab bar */}
      <nav
        aria-label={c("tabs")}
        className="bottom-bar fixed inset-x-0 bottom-0 z-[55] border-t border-hair bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-[560px] grid-cols-5">
          <li>
            <Link
              href="/"
              onClick={goTab}
              aria-current={isActive("/") ? "page" : undefined}
              className={`${tab} ${isActive("/") ? `text-gold ${mark}` : "text-soft"}`}
            >
              {ICON.home}
              <span className="max-w-full truncate">{nav("home")}</span>
            </Link>
          </li>
          <li>
            <Link
              href="/projects"
              onClick={goTab}
              aria-current={isActive("/projects") ? "page" : undefined}
              className={`${tab} ${isActive("/projects") ? `text-gold ${mark}` : "text-soft"}`}
            >
              {ICON.projects}
              <span className="max-w-full truncate">{nav("projects")}</span>
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={openSheet}
              aria-haspopup="dialog"
              aria-expanded={sheetOpen}
              className={`${tab} text-gold`}
            >
              {ICON.call}
              <span className="max-w-full truncate">{c("call")}</span>
            </button>
          </li>
          <li>
            <Link
              href="/showcase"
              onClick={goTab}
              aria-current={isActive("/showcase") ? "page" : undefined}
              className={`${tab} ${isActive("/showcase") ? `text-gold ${mark}` : "text-soft"}`}
            >
              {ICON.showcase}
              <span className="max-w-full truncate">{nav("showcase")}</span>
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                buzz();
                setMenuOpen(!menuOpen);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`${tab} ${menuOpen ? `text-gold ${mark}` : "text-soft"}`}
            >
              {menuOpen ? ICON.close : ICON.menu}
              <span className="max-w-full truncate">
                {menuOpen ? c("close") : c("menu")}
              </span>
            </button>
          </li>
        </ul>
      </nav>

      {/* Call sheet: drag the handle down, tap outside, or press Esc to close */}
      <dialog
        ref={sheetRef}
        aria-label={c("callTitle")}
        onClose={() => {
          setSheetOpen(false);
          setDragY(0);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) sheetRef.current?.close();
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 h-fit max-h-[85dvh] w-full max-w-none bg-transparent p-0 text-paper backdrop:bg-black/70 open:animate-[sheet-in_0.3s_ease-out] lg:hidden"
      >
        <div
          style={{
            transform: `translateY(${dragY}px)`,
            transition: dragging ? "none" : "transform 200ms ease",
          }}
          className="border-t border-gold bg-graphite pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          <div
            className="touch-none px-5 pb-2 pt-3"
            onPointerDown={(e) => {
              startY.current = e.clientY;
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (startY.current === null) return;
              setDragY(Math.max(0, e.clientY - startY.current));
            }}
            onPointerUp={() => {
              const far = dragY > 90;
              startY.current = null;
              setDragging(false);
              setDragY(0);
              if (far) sheetRef.current?.close();
            }}
            onPointerCancel={() => {
              startY.current = null;
              setDragging(false);
              setDragY(0);
            }}
          >
            <span
              aria-hidden="true"
              className="mx-auto mb-3 block h-1 w-10 rounded-full bg-gold/60"
            />
            <h2 className="font-serif text-2xl">{c("callTitle")}</h2>
          </div>

          <ul className="px-5">
            {SITE.phones.map((p, i) => (
              <li key={p.href}>
                <a
                  href={p.href}
                  className="flex min-h-14 items-center justify-between border-b border-hair py-2 text-lg active:text-gold"
                >
                  <span>{p.label}</span>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                    {i === 0 ? c("callMain") : c("call")}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-2 gap-3 px-5 pt-5">
            <a
              href={SITE.whatsapp}
              className="flex min-h-12 items-center justify-center border border-gold text-xs font-semibold uppercase tracking-[0.18em] text-gold"
            >
              WhatsApp
            </a>
            <a
              href={SITE.telegram}
              className="flex min-h-12 items-center justify-center border border-gold text-xs font-semibold uppercase tracking-[0.18em] text-gold"
            >
              Telegram
            </a>
            <Link
              href="/contact"
              onClick={() => sheetRef.current?.close()}
              className="btn-shine col-span-2 flex min-h-12 items-center justify-center bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-ink"
            >
              {c("startProject")}
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}