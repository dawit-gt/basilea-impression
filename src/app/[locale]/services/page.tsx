import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";

const SERVICES = [
  "architecture",
  "interiors",
  "workshop",
  "designBuild",
  "consultation",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Services" });
  return { title: t("title"), description: t("intro") };
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Services");
  const s = await getTranslations("Home.services");

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
      />

      <div className="mx-auto max-w-[1280px] px-5 pb-16 lg:px-12 lg:pb-24">
        {SERVICES.map((k, i) => (
          <article
            key={k}
            id={k}
            className="grid gap-4 border-t border-hair py-10 lg:grid-cols-[120px_1fr_1.4fr] lg:gap-10 lg:py-14"
          >
            <span className="font-serif text-5xl text-deep">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)]">
              {s(`${k}.title`)}
            </h2>
            <div>
              <p className="text-soft">{s(`${k}.text`)}</p>
              <Link
                href={`/contact?service=${k}`}
                className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
              >
                {t("ask")} →
              </Link>
            </div>
          </article>
        ))}
      </div>

      <CtaBand />
    </>
  );
}