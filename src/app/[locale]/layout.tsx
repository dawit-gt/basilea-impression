
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Script from "next/script";
import {
  Cormorant_Garamond,
  Montserrat,
  Noto_Sans_Ethiopic,
  Noto_Serif_Ethiopic,
} from "next/font/google";
import "../globals.css";
import { routing } from "@/i18n/routing";
import { organizationSchema } from "@/lib/schema";
import { SITE_URL } from "@/lib/site-url";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileNav from "@/components/MobileNav";
import JsonLd from "@/components/JsonLd";
import ScrollEffects from "@/components/motion/ScrollEffects";
import ScrollProgress from "@/components/motion/ScrollProgress";
import BackToTop from "@/components/motion/BackToTop";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-cormorant",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-montserrat",
});

const notoSerifEthiopic = Noto_Serif_Ethiopic({
  subsets: ["ethiopic"],
  variable: "--font-noto-serif-ethiopic",
  preload: false,
});

const notoSansEthiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  variable: "--font-noto-sans-ethiopic",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#131416",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("title"), template: "%s | Basilea Impressions" },
    description: t("description"),
    applicationName: "Basilea Impressions",
    openGraph: {
      type: "website",
      siteName: "Basilea Impressions",
      title: t("title"),
      description: t("description"),
      locale: locale === "am" ? "am_ET" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

const MOTION_SCRIPT =
  "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window)document.documentElement.classList.add('motion-ok')}catch(e){}";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Common");
  const meta = await getTranslations("Meta");

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${cormorant.variable} ${montserrat.variable} ${notoSerifEthiopic.variable} ${notoSansEthiopic.variable}`}
    >
      <body className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <Script
          id="motion-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }}
        />
        <NextIntlClientProvider>
          <a
            href="#main"
            className="absolute left-2 top-2 z-[100] -translate-y-20 bg-gold px-4 py-2 text-ink focus:translate-y-0"
          >
            {t("skip")}
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MobileNav />
          <ScrollProgress />
          <ScrollEffects />
          <BackToTop />
        </NextIntlClientProvider>
        <JsonLd data={organizationSchema(meta("description"))} />
      </body>
    </html>
  );
}
