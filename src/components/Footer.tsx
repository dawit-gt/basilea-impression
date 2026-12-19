import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NAV } from "@/lib/site";
import { EmailLink, PhoneList, SocialChips } from "./ContactLinks";

const heading =
  "mb-3 block text-xs font-semibold uppercase tracking-[0.24em] text-gold";

export default async function Footer() {
  const t = await getTranslations("Footer");
  const tn = await getTranslations("Nav");
  const c = await getTranslations("Common");

  return (
    <footer className="border-t border-hair bg-ink">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 pb-10 pt-12 lg:grid-cols-[2fr_1fr_1.4fr] lg:gap-9 lg:px-12 lg:pb-12 lg:pt-[72px]">
        <div>
          <Image
            src="/brand/logo-full.png"
            alt="Basilea Impressions"
            width={800}
            height={794}
            className="mb-5 h-24 w-auto lg:h-28"
          />
          <p className="max-w-[40ch] text-sm text-silver">{t("description")}</p>
          <p className="mt-3 font-serif text-xl italic text-soft">
            {c("tagline")}
          </p>
        </div>

        <nav aria-label={t("explore")}>
          <b className={heading}>{t("explore")}</b>
          <ul>
            {NAV.filter((n) => n.href !== "/").map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="group flex min-h-12 items-center justify-between gap-3 border-b border-hair text-paper transition-colors active:text-gold lg:min-h-10 lg:border-0 lg:text-silver lg:underline lg:decoration-gold/40 lg:underline-offset-4 lg:hover:text-gold lg:hover:decoration-gold"
                >
                  <span>{tn(n.key)}</span>
                  <span aria-hidden="true" className="text-lg text-gold lg:hidden">
                    ›
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <b className={heading}>{t("contact")}</b>
          <PhoneList />
          <EmailLink />
          <div className="mt-5">
            <SocialChips />
          </div>
          <p className="mt-6 text-sm text-silver">{t("rights")}</p>
        </div>
      </div>
    </footer>
  );
}