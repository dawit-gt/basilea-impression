import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import CtaBand from "@/components/CtaBand";
import Section from "@/components/Section";
import BeforeAfter from "@/components/projects/BeforeAfter";
import Gallery from "@/components/projects/Gallery";
import { getProjectBySlug } from "@/lib/public-projects";

export const revalidate = 60;

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getProjectBySlug(slug, locale);

  if (!p) return {};

  return {
    title: p.title,
    description: p.summary || undefined,
    openGraph: {
      type: "article",
      title: p.title,
      description: p.summary || undefined,
      images: p.cover ? [p.cover] : undefined,
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const project = await getProjectBySlug(slug, locale);
  if (!project) notFound();

  const t = await getTranslations("Projects");

  const details = [
    [t("details.category"), t(`categories.${project.category}`)],
    [t("details.location"), project.location],
    [t("details.year"), project.year ? String(project.year) : ""],
  ].filter(([, value]) => value);

  return (
    <>
      <section className="mx-auto max-w-[1280px] px-5 pb-8 pt-12 lg:px-12 lg:pt-20">
        <Link
          href="/projects"
          className="text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
        >
          ← {t("back")}
        </Link>

        <p className="mb-4 mt-8 text-xs font-medium uppercase tracking-[0.26em] text-gold">
          {t(`categories.${project.category}`)}
        </p>

        <h1 className="max-w-[20ch] text-[clamp(2.4rem,7vw,4.5rem)] leading-[1]">
          {project.title}
        </h1>

        {project.summary && (
          <p className="mt-6 max-w-[62ch] text-soft">{project.summary}</p>
        )}
      </section>

      {project.cover && (
        <div className="mx-auto max-w-[1280px] px-5 lg:px-12">
          <div className="relative aspect-[16/9] overflow-hidden bg-graphite">
            <Image
              src={project.cover}
              alt={project.title}
              fill
              priority
              sizes="(min-width: 1280px) 1180px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-12 lg:py-20">
        {details.length > 0 && (
          <dl className="space-y-5 self-start border border-hair p-6">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                  {label}
                </dt>
                <dd className="mt-1 text-soft">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {project.description && (
          <div className="max-w-[70ch] whitespace-pre-line text-soft">
            {project.description}
          </div>
        )}
      </div>

      {project.before && project.after && (
        <Section alt title={t("beforeAfter.title")}>
          <div className="max-w-[960px]">
            <BeforeAfter
              before={project.before}
              after={project.after}
              labels={{
                before: t("beforeAfter.before"),
                after: t("beforeAfter.after"),
                slider: t("beforeAfter.slider"),
              }}
            />
          </div>
        </Section>
      )}

      {project.gallery.length > 0 && (
        <Section title={t("gallery.title")}>
          <Gallery
            items={project.gallery}
            labels={{
              open: t("gallery.open"),
              dialog: t("gallery.dialog"),
              close: t("gallery.close"),
              prev: t("gallery.prev"),
              next: t("gallery.next"),
            }}
          />
        </Section>
      )}

      <CtaBand />
    </>
  );
}