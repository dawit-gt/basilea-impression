import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import ProjectGrid from "@/components/projects/ProjectGrid";
import { getPublishedProjects } from "@/lib/public-projects";
import { CATEGORIES } from "@/lib/projects";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Projects" });
  return { title: t("title"), description: t("intro") };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Projects");
  const projects = (await getPublishedProjects(locale)).map((p) => ({
    ...p,
    categoryLabel: t(`categories.${p.category}`),
  }));

  // Every category appears as a filter, even before it has projects
  const categories = CATEGORIES.map((c) => ({
    value: c,
    label: t(`categories.${c}`),
  }));

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <div className="mx-auto max-w-[1280px] px-5 pb-16 lg:px-12 lg:pb-24">
        <ProjectGrid projects={projects} categories={categories} />
      </div>

      <CtaBand />
    </>
  );
}