import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import ContactForms from "@/components/contact/ContactForms";
import { EmailLink, PhoneList, SocialChips } from "@/components/ContactLinks";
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

const label =
  "mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-gold";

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
            <h2 className={label}>{t("details.phone")}</h2>
            <PhoneList />
          </div>

          <div>
            <h2 className={label}>{t("details.email")}</h2>
            <EmailLink />
          </div>

          <div>
            <h2 className={label}>{t("details.social")}</h2>
            <SocialChips />
          </div>

          <p className="text-soft">{t("details.address")}</p>
        </aside>

        <ContactForms initialService={initialService} />
      </div>
    </>
  );
}