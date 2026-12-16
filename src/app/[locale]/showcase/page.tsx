import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import ShowcaseGrid from "@/components/showcase/ShowcaseGrid";
import { getShowcaseItems } from "@/lib/public-showcase";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Showcase" });
  return { title: t("title"), description: t("intro") };
}

export default async function ShowcasePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Showcase");
  const items = (await getShowcaseItems(locale)).map((i) => ({
    ...i,
    categoryLabel: t(`categories.${i.category}`),
  }));

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <div className="mx-auto max-w-[1280px] px-5 pb-16 lg:px-12 lg:pb-24">
        <ShowcaseGrid
          items={items}
          labels={{
            all: t("all"),
            filter: t("filter"),
            typeFilter: t("typeFilter"),
            photos: t("photos"),
            videos: t("videos"),
            video: t("video"),
            empty: t("empty"),
            noMatch: t("noMatch"),
            showMore: t("showMore"),
            dialog: t("dialog"),
            close: t("close"),
            prev: t("prev"),
            next: t("next"),
            noThumb: t("noThumb"),
          }}
        />
      </div>

      <CtaBand />
    </>
  );
}