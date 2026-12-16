import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import Values from "@/components/Values";
import CtaBand from "@/components/CtaBand";

const POINTS = ["p1", "p2", "p3", "p4", "p5", "p6"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Why" });
  return { title: t("title") };
}

export default async function WhyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Why");
  const h = await getTranslations("Home.why");
  const a = await getTranslations("About");

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} />

      <div className="mx-auto max-w-[1280px] px-5 pb-16 lg:px-12 lg:pb-24">
        <ul className="grid gap-4 md:grid-cols-2">
          {POINTS.map((k, i) => (
            <li key={k} className="border border-hair p-7 lg:p-9">
              <span className="font-serif text-3xl text-deep">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-3 font-serif text-[1.6rem] leading-snug">
                {h(k)}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <Section alt eyebrow={a("values.eyebrow")} title={a("values.title")}>
        <Values />
      </Section>

      <CtaBand />
    </>
  );
}