
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NAV, SITE } from "@/lib/site";

const link =
  "flex min-h-11 items-center text-sm text-silver transition-colors hover:text-gold";

export default async function Footer() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");
  const c = await getTranslations("Common");

  return (
    <footer className="border-t border-hair bg-ink">
      <div className="mx-auto grid max-w-[1280px] gap-9 px-5 pb-10 pt-14 lg:grid-cols-[2fr_1fr_1.4fr] lg:px-12 lg:pb-12 lg:pt-[72px]">
        <div>
          <Image
            src="/brand/logo-full.png"
            alt="Basilea Impressions"
            width={800}
            height={794}
            className="mb-5 h-28 w-auto"
          />
          <p className="max-w-[40ch] text-sm text-silver">
            {t("description")}
          </p>
          <p className="font-serif text-xl italic text-soft">
            {c("tagline")}
          </p>
        </div>

        <div>
          <b className="mb-3.5 block text-xs font-medium uppercase tracking-[0.24em] text-gold">
            {t("explore")}
          </b>
          {NAV.filter((n) => n.href !== "/").map((n) => (
            <Link key={n.href} href={n.href} className={link}>
              {nav(n.key)}
            </Link>
          ))}
        </div>

        <div>
          <b className="mb-3.5 block text-xs font-medium uppercase tracking-[0.24em] text-gold">
            {t("contact")}
          </b>
          {SITE.phones.map((p) => (
            <a key={p.href} href={p.href} className={link}>
              {p.label}
            </a>
          ))}
          <a href={`mailto:${SITE.email}`} className={link}>
            {SITE.email}
          </a>
          <div className="mt-4 flex flex-wrap gap-x-5">
            <a href={SITE.whatsapp} className={link}>WhatsApp</a>
            <a href={SITE.telegram} className={link}>Telegram</a>
            <a href={SITE.instagram} className={link}>Instagram</a>
            <a href={SITE.tiktok} className={link}>TikTok</a>
          </div>
          <p className="mt-4 text-sm text-silver">{t("rights")}</p>
        </div>
      </div>
    </footer>
  );
}
