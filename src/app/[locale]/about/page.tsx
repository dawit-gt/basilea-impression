import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import Values from "@/components/Values";
import CtaBand from "@/components/CtaBand";

const FOUNDERS = ["samuel", "jalel"] as const;
const SYMBOLS = ["crown", "fingerprint", "letter"] as const;

const SYMBOL_IMAGES: Record<(typeof SYMBOLS)[number], string> = {
  crown: "/brand/symbol-crown.webp",
  fingerprint: "/brand/symbol-fingerprint.webp",
  letter: "/brand/symbol-letter.webp",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });
  return { title: t("title"), description: t("who.p2") };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("About");
  const c = await getTranslations("Common");

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={c("tagline")}
      />

      {/* Who we are */}
      <Section eyebrow={t("who.eyebrow")} title={t("who.title")}>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div className="space-y-5 text-soft">
            <p>{t("who.p1")}</p>
            <p>{t("who.p2")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {FOUNDERS.map((k) => {
              const name = t(`who.${k}.name`);
              const initials = name
                .split(" ")
                .map((w) => w[0])
                .join("");
              return (
                <div
                  key={k}
                  className="flex items-center gap-5 border border-hair p-5"
                >
                  <div
                    aria-hidden="true"
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-gold font-serif text-xl text-gold"
                  >
                    {initials}
                  </div>
                  <div>
                    <h3 className="text-2xl">{name}</h3>
                    <p className="text-xs uppercase tracking-[0.2em] text-silver">
                      {t(`who.${k}.role`)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Name meaning */}
      <Section alt eyebrow={t("meaning.eyebrow")} title={t("meaning.title")}>
        <p lang="el" className="font-serif text-5xl text-gold lg:text-6xl">
          βασιλεία
        </p>
        <p className="mb-8 mt-3 text-xs font-medium uppercase tracking-[0.26em] text-silver">
          {t("meaning.words")}
        </p>
        <div className="max-w-[70ch] space-y-5 text-soft">
          <p>{t("meaning.p1")}</p>
          <p>{t("meaning.p2")}</p>
        </div>
      </Section>

      {/* Foundation */}
      <Section eyebrow={t("foundation.eyebrow")} title={t("foundation.title")}>
        <blockquote className="max-w-[40ch] border-l-2 border-gold pl-6">
          <p className="font-serif text-[clamp(1.6rem,3.5vw,2.4rem)] italic leading-snug">
            {t("foundation.verse")}
          </p>
          <footer className="mt-4 text-xs font-semibold uppercase tracking-[0.26em] text-gold">
            {t("foundation.ref")}
          </footer>
        </blockquote>
        <p className="mt-8 max-w-[70ch] text-soft">{t("foundation.text")}</p>
      </Section>

      {/* Vision and mission */}
      <Section alt>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="mb-4 text-[clamp(1.8rem,4vw,2.6rem)]">
              {t("vision.title")}
            </h2>
            <p className="text-soft">{t("vision.text")}</p>
          </div>
          <div>
            <h2 className="mb-4 text-[clamp(1.8rem,4vw,2.6rem)]">
              {t("mission.title")}
            </h2>
            <p className="text-soft">{t("mission.text")}</p>
          </div>
        </div>
      </Section>

      {/* Values */}
      <Section eyebrow={t("values.eyebrow")} title={t("values.title")}>
        <Values />
      </Section>

      {/* Design philosophy */}
      <Section
        alt
        eyebrow={t("philosophy.eyebrow")}
        title={t("philosophy.title")}
      >
        <div className="max-w-[70ch] space-y-5 text-soft">
          <p>{t("philosophy.p1")}</p>
          <p>{t("philosophy.p2")}</p>
        </div>
      </Section>

      {/* Brand story */}
      <Section eyebrow={t("brand.eyebrow")} title={t("brand.title")}>
        <div className="max-w-[70ch] space-y-5 text-soft">
          <p>{t("brand.p1")}</p>
          <p>{t("brand.p2")}</p>
        </div>

        <Image
          src="/brand/logo-full.png"
          alt="Basilea Impressions"
          width={800}
          height={794}
          className="my-10 h-56 w-auto"
        />

        <h3 className="mb-6 mt-14 text-[1.8rem]">{t("brand.symbolTitle")}</h3>
        <p className="mb-8 max-w-[70ch] text-soft">{t("brand.symbolIntro")}</p>

        <div className="stagger-3 grid gap-5 md:grid-cols-3">
          {SYMBOLS.map((k) => (
            <article
              key={k}
              data-reveal
              className="theme-light group overflow-hidden bg-ink text-paper"
            >
              <div className="overflow-hidden border-b-[3px] border-[#d0b050] bg-[#131416]">
                <Image
                  src={SYMBOL_IMAGES[k]}
                  alt=""
                  width={420}
                  height={252}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.06]"
                />
              </div>
              <div className="p-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.26em] text-gold">
                  {t(`brand.${k}.label`)}
                </p>
                <h4 className="mb-3 font-serif text-2xl">
                  {t(`brand.${k}.title`)}
                </h4>
                <p className="text-sm text-soft">{t(`brand.${k}.text`)}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 border border-hair bg-graphite p-6 lg:p-8">
          <h4 className="mb-3 font-serif text-2xl">{t("brand.faith.title")}</h4>
          <p className="max-w-[70ch] text-soft">{t("brand.faith.text")}</p>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}