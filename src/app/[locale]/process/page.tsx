import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";

const PHASES = ["p1", "p2", "p3", "p4", "p5"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Process" });
  return { title: t("title"), description: t("intro") };
}

export default async function ProcessPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Process");

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
      />

      <ol className="mx-auto max-w-[1280px] px-5 pb-16 lg:px-12 lg:pb-24">
        {PHASES.map((k, i) => (
          <li
            key={k}
            className="grid gap-4 border-t border-hair py-10 lg:grid-cols-[180px_1fr_1.4fr] lg:gap-10 lg:py-14"
          >
            <div>
              <span className="block text-xs font-medium uppercase tracking-[0.26em] text-gold">
                {t("phase")}
              </span>
              <span className="font-serif text-6xl leading-none text-gold">
                {i + 1}
              </span>
            </div>
            <h2 className="text-[clamp(1.6rem,3.2vw,2.2rem)]">
              {t(`${k}.title`)}
            </h2>
            <p className="text-soft">{t(`${k}.text`)}</p>
          </li>
        ))}
      </ol>

      <CtaBand />
    </>
  );
}