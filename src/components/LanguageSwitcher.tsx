"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const next = locale === "en" ? "am" : "en";

  return (
    <Link
      href={pathname}
      locale={next}
      lang={next}
      hrefLang={next}
      className="flex min-h-11 items-center border border-hair px-3.5 text-xs font-medium text-soft transition-colors hover:border-gold hover:text-gold"
    >
      {next === "am" ? "አማርኛ" : "English"}
    </Link>
  );
}
