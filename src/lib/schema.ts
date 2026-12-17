
import { SITE } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";

export function organizationSchema(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Basilea Impressions",
    legalName: "Basilea Impression Trading PLC",
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-full.png`,
    description,
    email: SITE.email,
    telephone: SITE.phones[0].href.replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Addis Ababa",
      addressCountry: "ET",
    },
    founder: [
      { "@type": "Person", name: "Samuel Getachew" },
      { "@type": "Person", name: "Jalel Tesfaye" },
    ],
    sameAs: [SITE.instagram, SITE.tiktok, SITE.telegram],
  };
}
