import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SITE } from "@/lib/site";
import Section from "@/components/Section";
import ProjectCard from "@/components/projects/ProjectCard";
import { getFeaturedProjects } from "@/lib/public-projects";

export const revalidate = 60;

const SERVICES = [
  "architecture",
  "interiors",
  "workshop",
  "designBuild",
  "consultation",
] as const;
const PHASES = ["p1", "p2", "p3", "p4", "p5"] as const;
const WHY = ["p1", "p2", "p3", "p4", "p5", "p6"] as const;

const btnGold =
  "inline-flex min-h-12 items-center bg-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873]";
const btnLine =
  "inline-flex min-h-12 items-center border border-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-ink";
const more =
  "mt-8 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const c = await getTranslations("Common");
  const f = await getTranslations("Featured");
  const p = await getTranslations("Projects");

  // The featured strip is optional: if the database is unreachable, skip it
  let featured: Awaited<ReturnType<typeof getFeaturedProjects>> = [];
  try {
    featured = await getFeaturedProjects(locale, 3);
  } catch {
    featured = [];
  }

  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 lg:px-12 lg:py-32">
        <p className="mb-5 text-xs font-medium uppercase tracking-[0.26em] text-gold">
          {t("hero.eyebrow")}
        </p>
        <h1 className="max-w-[16ch] text-[clamp(2.6rem,9vw,5.25rem)] leading-[0.98]">
          {t("hero.title")}
        </h1>
        <p className="mb-9 mt-7 max-w-[62ch] text-soft">{t("hero.body")}</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/contact" className={btnGold}>
            {c("startProject")}
          </Link>
          <Link href="/services" className={btnLine}>
            {t("hero.secondary")}
          </Link>
        </div>
      </section>

      {/* Who we are */}
      <Section alt eyebrow={t("who.eyebrow")} title={t("who.title")}>
        <p className="max-w-[70ch] text-soft">{t("who.body")}</p>
        <Link href="/about" className={`${more} mt-6`}>
          {t("who.link")} →
        </Link>
      </Section>

      {/* Services */}
      <Section eyebrow={t("services.eyebrow")} title={t("services.title")}>
        <div className="grid gap-px border border-hair bg-hair md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((k, i) => (
            <article key={k} className="bg-ink p-7 lg:p-9">
              <span className="font-serif text-2xl text-deep">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mb-3 mt-3 text-[1.7rem]">
                {t(`services.${k}.title`)}
              </h3>
              <p className="text-sm text-soft">{t(`services.${k}.text`)}</p>
            </article>
          ))}
          <div className="flex items-center bg-graphite p-7 lg:p-9">
            <p className="font-serif text-2xl italic text-gold">
              {c("tagline")}
            </p>
          </div>
        </div>
        <Link href="/services" className={more}>
          {t("services.link")} →
        </Link>
      </Section>

      {/* Selected projects */}
      {featured.length > 0 && (
        <Section alt eyebrow={f("eyebrow")} title={f("title")}>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((proj) => (
              <ProjectCard
                key={proj.id}
                project={{
                  ...proj,
                  categoryLabel: p(`categories.${proj.category}`),
                }}
                viewLabel={p("view")}
              />
            ))}
          </div>
          <Link href="/projects" className={more}>
            {f("link")} →
          </Link>
        </Section>
      )}

      {/* Process */}
      <Section
        eyebrow={t("process.eyebrow")}
        title={t("process.title")}
        intro={t("process.intro")}
      >
        <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          {PHASES.map((k, i) => (
            <li key={k} className="border-t border-gold pt-5">
              <span className="font-serif text-4xl text-gold">{i + 1}</span>
              <h3 className="mt-2 text-xl leading-tight">
                {t(`process.${k}`)}
              </h3>
            </li>
          ))}
        </ol>
        <Link href="/process" className={`${more} mt-10`}>
          {t("process.cta")} →
        </Link>
      </Section>

      {/* Why Basilea */}
      <Section alt eyebrow={t("why.eyebrow")} title={t("why.title")}>
        <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {WHY.map((k) => (
            <li key={k} className="border-l-2 border-gold pl-5 text-soft">
              {t(`why.${k}`)}
            </li>
          ))}
        </ul>
        <Link href="/why-basilea" className={`${more} mt-10`}>
          {t("why.link")} →
        </Link>
      </Section>

      {/* Closing call to action */}
      <section className="border-t border-hair bg-ink">
        <div className="mx-auto max-w-[1280px] px-5 py-16 text-center lg:px-12 lg:py-24">
          <h2 className="mx-auto max-w-[20ch] text-[clamp(2rem,5vw,3.4rem)]">
            {t("cta.title")}
          </h2>
          <p className="mx-auto mt-5 max-w-[50ch] text-soft">{t("cta.body")}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/contact" className={btnGold}>
              {c("startProject")}
            </Link>
            <a href={SITE.phones[0].href} className={btnLine}>
              {c("call")} {SITE.phones[0].label}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}