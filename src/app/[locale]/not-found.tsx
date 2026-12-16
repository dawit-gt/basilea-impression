import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-24 lg:px-12 lg:py-32">
      <p className="mb-5 text-xs font-medium uppercase tracking-[0.26em] text-gold">
        404
      </p>
      <h1 className="max-w-[18ch] text-[clamp(2.4rem,7vw,4.5rem)] leading-[1]">
        {t("title")}
      </h1>
      <p className="mb-9 mt-6 max-w-[56ch] text-soft">{t("body")}</p>
      <Link
        href="/"
        className="inline-flex min-h-12 items-center bg-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873]"
      >
        {t("home")}
      </Link>
    </section>
  );
}