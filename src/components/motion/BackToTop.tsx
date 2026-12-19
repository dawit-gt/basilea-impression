
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function BackToTop() {
  const t = useTranslations("Common");
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setShow(window.scrollY > 700);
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
    <button
      type="button"
      aria-label={t("backToTop")}
      tabIndex={show ? 0 : -1}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        })
      }
      className={`floating fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3.5 z-[60] flex h-11 w-11 items-center justify-center border border-gold bg-ink/90 text-xl text-gold backdrop-blur transition-all duration-300 hover:bg-gold hover:text-ink lg:bottom-6 lg:left-6 lg:right-auto lg:h-12 lg:w-12 ${
        show
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      ↑
    </button>
  );
}