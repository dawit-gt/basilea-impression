
"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

const OPTIONS = [
  { code: "en", short: "EN", name: "English" },
  { code: "am", short: "አማ", name: "አማርኛ" },
] as const;

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Common");

  const [target, setTarget] = useState<string>(locale);
  const [pending, startTransition] = useTransition();

  // While the new page loads, the pill already shows the chosen language
  const shown = pending ? target : locale;

  function choose(code: string) {
    if (code === locale || pending) return;
    setTarget(code);

    // Keep the same page, filters (?category=...) and section (#...)
    const rest = window.location.search + window.location.hash;
    startTransition(() => {
      router.replace(`${pathname}${rest}`, { locale: code });
    });
  }

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="relative inline-flex shrink-0 border border-hair p-0.5"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] bg-gold transition-transform duration-300 ease-out ${
          shown === "am" ? "translate-x-full" : "translate-x-0"
        } ${pending ? "animate-pulse" : ""}`}
      />

      {OPTIONS.map((o) => {
        const active = shown === o.code;
        return (
          <button
            key={o.code}
            type="button"
            lang={o.code}
            aria-label={o.name}
            aria-pressed={active}
            title={o.name}
            onClick={() => choose(o.code)}
            className={`relative z-10 h-10 w-9 text-[11px] font-semibold transition-colors duration-300 sm:w-[46px] sm:text-xs ${
              active ? "text-ink" : "text-soft hover:text-gold"
            }`}
          >
            {o.short}
          </button>
        );
      })}
    </div>
  );
}