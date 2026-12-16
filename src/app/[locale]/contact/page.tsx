import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import ContactForms from "@/components/contact/ContactForms";
import { SITE } from "@/lib/site";
import { SERVICE_KEYS } from "@/lib/validation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  return { title: t("eyebrow"), description: t("intro") };
}

const link = "block text-soft transition-colors hover:text-gold";

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const { service } = await searchParams;
  const initialService = SERVICE_KEYS.find((k) => k === service) ?? "";

  const t = await getTranslations("Contact");

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
      />

      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 pb-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:px-12 lg:pb-28">
        <aside className="space-y-8 lg:pt-2">
          <div>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-gold">
              {t("details.phone")}
            </h2>
            {SITE.phones.map((p) => (
              <a key={p.href} href={p.href} className={link}>
                {p.label}
              </a>
            ))}
          </div>

          <div>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-gold">
              {t("details.email")}
            </h2>
            <a href={`mailto:${SITE.email}`} className={link}>
              {SITE.email}
            </a>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-gold">
              {t("details.social")}
            </h2>
            <a href={SITE.whatsapp} className={link}>WhatsApp</a>
            <a href={SITE.telegram} className={link}>Telegram</a>
            <a href={SITE.instagram} className={link}>Instagram</a>
            <a href={SITE.tiktok} className={link}>TikTok</a>
          </div>

          <p className="text-soft">{t("details.address")}</p>
        </aside>

        <ContactForms initialService={initialService} />
      </div>
    </>
  );
}