
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { Reveal } from "@/components/motion/Reveal";
import ServiceNav from "@/components/services/ServiceNav";
import { getServiceImages } from "@/lib/public-service-images";
import { SERVICE_KEYS } from "@/lib/validation";

export const revalidate = 60;

const INCLUDED: Record<string, string[]> = {
  architecture: ["i1", "i2", "i3", "i4"],
  interiors: ["i1", "i2", "i3", "i4"],
  workshop: [],
  designBuild: [],
  consultation: [],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Services" });
  return { title: t("metaTitle"), description: t("intro") };
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Services");

  // The page still shows its text if the photos cannot be loaded
  let images: Awaited<ReturnType<typeof getServiceImages>> = {};
  try {
    images = await getServiceImages(locale);
  } catch {}

  const navItems = SERVICE_KEYS.map((k) => ({
    id: k,
    label: t(`items.${k}.title`),
  }));

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

      <ServiceNav items={navItems} label={t("jump")} />

      {SERVICE_KEYS.map((k, i) => {
        const flip = i % 2 === 1;
        const img = images[k];
        const title = t(`items.${k}.title`);

        return (
          <section
            key={k}
            id={k}
            className={`scroll-mt-32 border-b border-hair bg-ink text-paper ${
              flip ? "" : "theme-light"
            }`}
          >
            <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:py-24">
              <Reveal
                variant={flip ? "right" : "left"}
                className={flip ? "lg:order-2" : ""}
              >
                <p className="mb-5 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.26em] text-gold">
                  <span aria-hidden="true" className="h-px w-10 bg-gold" />
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="text-[clamp(2rem,4.5vw,3.2rem)]">{title}</h2>
                <p className="mt-5 max-w-[56ch] text-soft">
                  {t(`items.${k}.intro`)}
                </p>
                <p className="mt-4 max-w-[56ch] text-soft">
                  {t(`items.${k}.detail`)}
                </p>

                {INCLUDED[k].length > 0 && (
                  <>
                    <p className="mb-3 mt-8 text-xs font-semibold uppercase tracking-[0.24em] text-gold">
                      {t("included")}
                    </p>
                    <ul className="space-y-2 text-soft">
                      {INCLUDED[k].map((n) => (
                        <li key={n} className="flex gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold"
                          />
                          {t(`items.${k}.${n}`)}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
                  <Link
                    href={`/contact?service=${k}`}
                    className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
                  >
                    {t("ask")} →
                  </Link>
                  {k === "designBuild" && (
                    <Link
                      href="/process"
                      className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
                    >
                      {t("process")} →
                    </Link>
                  )}
                </div>
              </Reveal>

              <Reveal
                variant={flip ? "left" : "right"}
                delayMs={120}
                className={flip ? "lg:order-1" : ""}
              >
                <div className="group relative aspect-[4/3] overflow-hidden border border-gold/60 bg-graphite">
                  {img ? (
                    <Image
                      src={img.src}
                      alt={img.alt || title}
                      fill
                      sizes="(min-width: 1024px) 600px, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-full items-center justify-center"
                    >
                      <Image
                        src="/brand/logo-symbol.png"
                        alt=""
                        width={310}
                        height={240}
                        className="h-24 w-auto opacity-30"
                      />
                    </div>
                  )}
                </div>
              </Reveal>
            </div>
          </section>
        );
      })}

      <CtaBand />
    </>
  );
}
