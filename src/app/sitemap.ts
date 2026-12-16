import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { createPublicClient } from "@/lib/supabase/public";
import { SITE_URL } from "@/lib/site-url";

export const revalidate = 3600;

const STATIC_PATHS = [
  "",
  "/services",
  "/projects",
  "/showcase",
  "/process",
  "/about",
  "/why-basilea",
  "/contact",
];

function entries(path: string, lastModified?: Date): MetadataRoute.Sitemap {
  const languages: Record<string, string> = Object.fromEntries(
    routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
  );
  languages["x-default"] = `${SITE_URL}/${routing.defaultLocale}${path}`;

  return routing.locales.map((l) => ({
    url: `${SITE_URL}/${l}${path}`,
    lastModified,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = STATIC_PATHS.flatMap((p) => entries(p));

  // Published projects only (the database rules hide everything else)
  try {
    const { data } = await createPublicClient()
      .from("projects")
      .select("slug, updated_at");
    const projects = (data ?? []).flatMap((p) =>
      entries(`/projects/${p.slug}`, new Date(p.updated_at)),
    );
    return [...pages, ...projects];
  } catch {
    return pages;
  }
}