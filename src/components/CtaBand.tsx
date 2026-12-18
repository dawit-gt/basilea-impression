import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SITE } from "@/lib/site";

export default async function CtaBand() {
  const t = await getTranslations("Home");
  const c = await getTranslations("Common");

  return (
    <section className="border-t border-hair bg-ink">
      <div
        data-reveal="zoom"
        className="mx-auto max-w-[1280px] px-5 py-16 text-center lg:px-12 lg:py-24"
      >
        <Image
          src="/brand/logo-full.png"
          alt="Basilea Impressions"
          width={800}
          height={794}
          className="mx-auto mb-8 h-32 w-auto lg:h-40"
        />
        <h2 className="mx-auto max-w-[20ch] text-[clamp(2rem,5vw,3.4rem)]">
          {t("cta.title")}
        </h2>
        <p className="mx-auto mt-5 max-w-[50ch] text-soft">{t("cta.body")}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/contact"
            className="btn-shine inline-flex min-h-12 items-center bg-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873]"
          >
            {c("startProject")}
          </Link>
          <a
            href={SITE.phones[0].href}
            className="inline-flex min-h-12 items-center border border-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-ink"
          >
            {c("call")} {SITE.phones[0].label}
          </a>
        </div>
      </div>
    </section>
  );
}