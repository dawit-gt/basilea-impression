"use client";

import { useEffect, useRef, useState } from "react";
import { useLinkStatus } from "next/link";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV, SITE } from "@/lib/site";
import { useSwipe } from "@/lib/use-swipe";
import { useMenu } from "./MenuContext";

/** Pulses while the next page is loading (slow connections) */
function Pending({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useLinkStatus();
  return (
    <span className={`${className} ${pending ? "animate-pulse" : ""}`}>
      {children}
    </span>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" />
    </svg>
  );
}

export default function MobileNav() {
  const nav = useTranslations("Nav");
  const c = useTranslations("Common");
  const pathname = usePathname();
  const { open: menuOpen, close } = useMenu();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const startY = useRef<number | null>(null);

  // Swipe right on the menu to close it
  const menuSwipe = useSwipe(() => {}, close);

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

  // Tapping the page you are already on just closes the menu
  const goTo = (href: string) => {
    buzz();
    if (href === pathname) close();
  };

  // Lock page scroll while the menu or the sheet is open
  useEffect(() => {
    document.body.style.overflow = menuOpen || sheetOpen ? "hidden" : "";
    if (menuOpen) document.body.dataset.menu = "open";
    else delete document.body.dataset.menu;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      delete document.body.dataset.menu;
    };
  }, [menuOpen, sheetOpen, close]);

  // Close the menu if the screen becomes wide (a tablet is rotated)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) close();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [close]);

  // Hide the floating buttons while the on-screen keyboard is in use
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
    close();
    setSheetOpen(true);
    sheetRef.current?.showModal();
  }

  return (
    <>
      {/* Full-screen menu (the header above it stays visible) */}
      <div
        id="mobile-menu"
        {...menuSwipe}
        className={`fixed inset-0 z-40 flex touch-pan-y flex-col overflow-y-auto overscroll-contain bg-ink px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-24 transition-[transform,visibility] duration-300 lg:hidden ${
          menuOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <nav aria-label={c("menu")}>
          <ul>
            {NAV.map((n, i) => {
              const active = isActive(n.href);
              return (
                <li
                  key={n.href}
                  style={{ transitionDelay: menuOpen ? `${100 + i * 45}ms` : "0ms" }}
                  className={`transition-all duration-500 ${
                    menuOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                  }`}
                >
                  <Link
                    href={n.href}
                    onClick={() => goTo(n.href)}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex min-h-14 items-center border-b border-hair pl-3 transition-colors active:bg-graphite ${
                      active
                        ? "text-gold before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:bg-gold"
                        : ""
                    }`}
                  >
                    <Pending className="flex w-full items-center gap-4">
                      <span className="w-6 shrink-0 text-xs font-semibold tracking-[0.15em] text-gold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="menu-title flex-1 font-serif font-medium">
                        {nav(n.key)}
                      </span>
                      <span aria-hidden="true" className="pr-1 text-xl text-gold">
                        ›
                      </span>
                    </Pending>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto space-y-4 pt-8">
          <Link
            href="/contact"
            onClick={() => goTo("/contact")}
            className="btn-shine flex min-h-12 items-center justify-center bg-gold text-xs font-semibold uppercase tracking-[0.2em] text-ink"
          >
            <Pending>{c("startProject")}</Pending>
          </Link>
          <div className="flex flex-wrap gap-2">
            {[
              ["WhatsApp", SITE.whatsapp],
              ["Telegram", SITE.telegram],
              ["Instagram", SITE.instagram],
              ["TikTok", SITE.tiktok],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="inline-flex min-h-11 items-center gap-2 border border-gold/60 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-gold active:bg-gold active:text-ink"
              >
                {label}
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Call button: bottom-left, so the bottom-right stays free */}
      <button
        type="button"
        onClick={openSheet}
        aria-haspopup="dialog"
        aria-expanded={sheetOpen}
        className="floating fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] left-3.5 z-[60] flex min-h-12 items-center gap-2 bg-gold px-5 text-xs font-semibold uppercase tracking-[0.18em] text-ink shadow-lg lg:hidden"
      >
        <PhoneIcon />
        <span>{c("call")}</span>
      </button>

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
            <h2 className="font-serif">{c("callTitle")}</h2>
          </div>

          <ul className="px-5">
            {SITE.phones.map((p, i) => (
              <li key={p.href}>
                <a
                  href={p.href}
                  className="flex min-h-14 items-center justify-between border-b border-hair py-2 text-lg active:text-gold"
                >
                  <span className="underline decoration-gold/50 underline-offset-4">
                    {p.label}
                  </span>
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
              className="flex min-h-12 items-center justify-center gap-2 border border-gold text-xs font-semibold uppercase tracking-[0.18em] text-gold active:bg-gold active:text-ink"
            >
              WhatsApp <span aria-hidden="true">↗</span>
            </a>
            <a
              href={SITE.telegram}
              className="flex min-h-12 items-center justify-center gap-2 border border-gold text-xs font-semibold uppercase tracking-[0.18em] text-gold active:bg-gold active:text-ink"
            >
              Telegram <span aria-hidden="true">↗</span>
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