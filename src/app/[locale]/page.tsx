
import Image from "next/image";
import type { CSSProperties } from "react";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Section from "@/components/Section";
import CtaBand from "@/components/CtaBand";
import HeroSlider from "@/components/home/HeroSlider";
import Parallax from "@/components/motion/Parallax";
import { Reveal, RevealWords } from "@/components/motion/Reveal";
import ProjectCard from "@/components/projects/ProjectCard";
import { getFeaturedProjects } from "@/lib/public-projects";
import { getSiteImages } from "@/lib/public-site-images";

export const revalidate = 60;

const SERVICES = [
  "architecture",
  "interiors",
  "workshop",
  "designBuild",
  "consultation",
] as const;
const STRIP = ["p1", "p2", "p3", "p4"] as const;
const PHASES = ["p1", "p2", "p3", "p4", "p5"] as const;
const WHY = ["p1", "p2", "p3", "p4", "p5", "p6"] as const;

const btnGold =
  "btn-shine inline-flex min-h-12 items-center bg-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873]";
const btnLine =
  "inline-flex min-h-12 items-center border border-gold px-[26px] text-xs font-semibold uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-ink";
const more =
  "mt-8 inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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

  // Photos and featured projects are optional: if the database is
  // unreachable the page still shows its text.
  let featured: Awaited<ReturnType<typeof getFeaturedProjects>> = [];
  let images: Awaited<ReturnType<typeof getSiteImages>> = {
    hero: [],
    who: null,
  };
  try {
    featured = await getFeaturedProjects(locale, 3);
  } catch {}
  try {
    images = await getSiteImages(locale);
  } catch {}

  const hasHero = images.hero.length > 0;

  return (
    <>
      {/* Hero */}
      <section>
        <div
          className={`mx-auto max-w-[1280px] items-center gap-10 px-5 py-14 lg:gap-16 lg:px-12 lg:py-20 ${
            hasHero ? "grid lg:grid-cols-[1.05fr_1fr]" : "py-20 lg:py-32"
          }`}
        >
          <div>
            <p
              className="intro mb-5 text-xs font-medium uppercase tracking-[0.26em] text-gold"
              style={d(0)}
            >
              {t("hero.eyebrow")}
            </p>
            <h1 className="max-w-[16ch] text-[clamp(2.6rem,8vw,5rem)] leading-[0.98]">
              <RevealWords text={t("hero.title")} start={120} step={90} />
            </h1>
            <p className="intro mb-9 mt-7 max-w-[52ch] text-soft" style={d(650)}>
              {t("hero.body")}
            </p>
            <div className="intro flex flex-wrap gap-4" style={d(800)}>
              <Link href="/contact" className={btnGold}>
                {c("startProject")}
              </Link>
              <Link href="/projects" className={btnLine}>
                {t("hero.secondary")}
              </Link>
            </div>
          </div>

          {hasHero && (
            <div className="intro-fade" style={d(300)}>
              <HeroSlider
                images={images.hero}
                labels={{
                  label: t("slider.label"),
                  prev: t("slider.prev"),
                  next: t("slider.next"),
                  pause: t("slider.pause"),
                  play: t("slider.play"),
                  goTo: t("slider.goTo"),
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Short points */}
      <div className="border-y border-hair">
        <ul className="stagger-4 mx-auto grid max-w-[1280px] grid-cols-2 gap-x-6 gap-y-3 px-5 py-5 sm:flex sm:flex-wrap sm:justify-between sm:gap-x-8 lg:px-12">
          {STRIP.map((k) => (
            <li
              key={k}
              data-reveal
              className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-paper"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
              {t(`strip.${k}`)}
            </li>
          ))}
        </ul>
      </div>

      {/* Who we are */}
      <section className="theme-light border-b border-hair bg-ink text-paper">
        <div
          className={`mx-auto max-w-[1280px] items-center gap-12 px-5 py-16 lg:gap-20 lg:px-12 lg:py-24 ${
            images.who ? "grid lg:grid-cols-2" : ""
          }`}
        >
          {images.who && (
            <Reveal variant="left" className="w-full max-w-[560px] pb-3 pr-3">
              <div className="frame-offset">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-graphite">
                  <Parallax className="absolute inset-x-0 -inset-y-[7%]">
                    <Image
                      src={images.who.src}
                      alt={images.who.alt}
                      fill
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="object-cover"
                    />
                  </Parallax>
                </div>
              </div>
            </Reveal>
          )}

          <Reveal delayMs={150}>
            <p className="mb-5 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.26em] text-gold">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              {t("who.eyebrow")}
            </p>
            <h2 className="text-[clamp(2rem,4.5vw,3.2rem)]">{t("who.title")}</h2>
            <p className="mt-5 max-w-[56ch] text-soft">{t("who.body")}</p>
            <Link href="/about" className={`${more} mt-6`}>
              {t("who.link")} →
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <Section eyebrow={t("services.eyebrow")} title={t("services.title")}>
        <div className="stagger-3 grid gap-px border border-hair bg-hair md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((k, i) => (
            <div key={k} data-reveal className="bg-ink">
              <article className="sweep h-full p-7 lg:p-9">
                <span className="num font-serif text-2xl text-deep">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mb-3 mt-3 text-[1.7rem]">
                  {t(`services.${k}.title`)}
                </h3>
                <p className="text-sm text-soft">{t(`services.${k}.text`)}</p>
              </article>
            </div>
          ))}
          <div data-reveal className="flex items-center bg-graphite p-7 lg:p-9">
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
          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
            {featured.map((proj) => (
              <div
                key={proj.id}
                className="shrink-0 basis-[82%] snap-start md:basis-auto"
              >
                <ProjectCard
                  project={{
                    ...proj,
                    categoryLabel: p(`categories.${proj.category}`),
                  }}
                  viewLabel={p("view")}
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-silver md:hidden">
            <span aria-hidden="true">← → </span>
            {c("swipe")}
          </p>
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
        <ol className="stagger-5 -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-5 [&::-webkit-scrollbar]:hidden">
          {PHASES.map((k, i) => (
            <li
              key={k}
              data-reveal
              className="shrink-0 basis-[68%] snap-start border-t border-gold pt-5 md:basis-auto"
            >
              <span className="font-serif text-4xl text-gold">{i + 1}</span>
              <h3 className="mt-2 text-xl leading-tight">
                {t(`process.${k}`)}
              </h3>
            </li>
          ))}
        </ol>
        <p className="mt-1 text-xs text-silver md:hidden">
          <span aria-hidden="true">← → </span>
          {c("swipe")}
        </p>
        <Link href="/process" className={`${more} mt-10`}>
          {t("process.cta")} →
        </Link>
      </Section>

      {/* Why Basilea */}
      <Section alt eyebrow={t("why.eyebrow")} title={t("why.title")}>
        <ul className="stagger-2 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {WHY.map((k) => (
            <li
              key={k}
              data-reveal
              className="border-l-2 border-gold pl-5 text-soft"
            >
              {t(`why.${k}`)}
            </li>
          ))}
        </ul>
        <Link href="/why-basilea" className={`${more} mt-10`}>
          {t("why.link")} →
        </Link>
      </Section>

      <CtaBand />
    </>
  );
}
