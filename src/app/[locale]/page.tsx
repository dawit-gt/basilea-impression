import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const c = await getTranslations("Common");

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-20 lg:px-12 lg:py-28">
      <p className="mb-5 text-xs font-medium uppercase tracking-[0.26em] text-gold">
        {t("eyebrow")}
      </p>
      <h1 className="text-[clamp(2.6rem,9vw,5.25rem)] leading-[0.98]">
        {t("title")}
      </h1>
      <p className="mb-9 mt-7 max-w-[62ch] text-soft">{t("body")}</p>
      <Link
        href="/contact"
        className="inline-flex min-h-12 items-center bg-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873]"
      >
        {c("startProject")}
      </Link>
    </section>
  );
}