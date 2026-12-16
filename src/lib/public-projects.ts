import { createPublicClient } from "@/lib/supabase/public";
import { mediaUrl } from "@/lib/media";

const pick = (locale: string, en: string | null, am: string | null) =>
  ((locale === "am" && am ? am : en) ?? "").trim();

export type ProjectSummary = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  location: string;
  year: number | null;
  cover: string | null;
};

const CARD_COLUMNS =
  "id, slug, title_en, title_am, summary_en, summary_am, category, location, year, cover_path";

type Row = {
  id: string;
  slug: string;
  title_en: string;
  title_am: string | null;
  summary_en: string | null;
  summary_am: string | null;
  category: string;
  location: string | null;
  year: number | null;
  cover_path: string | null;
};

function toSummary(r: Row, locale: string): ProjectSummary {
  return {
    id: r.id,
    slug: r.slug,
    title: pick(locale, r.title_en, r.title_am),
    summary: pick(locale, r.summary_en, r.summary_am),
    category: r.category,
    location: r.location ?? "",
    year: r.year,
    cover: mediaUrl(r.cover_path),
  };
}

export async function getPublishedProjects(locale: string) {
  const { data, error } = await createPublicClient()
    .from("projects")
    .select(CARD_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("published_at", { ascending: false });
  if (error) throw new Error(`projects: ${error.code}`);
  return (data as Row[]).map((r) => toSummary(r, locale));
}

export async function getFeaturedProjects(locale: string, limit = 3) {
  const { data, error } = await createPublicClient()
    .from("projects")
    .select(CARD_COLUMNS)
    .eq("featured", true)
    .order("sort_order", { ascending: true })
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`featured: ${error.code}`);
  return (data as Row[]).map((r) => toSummary(r, locale));
}

export type ProjectImage = { src: string; alt: string };

export async function getProjectBySlug(slug: string, locale: string) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;

  const db = createPublicClient();
  const { data: p, error } = await db
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`project: ${error.code}`);
  if (!p) return null;

  const { data: imgs, error: imgError } = await db
    .from("project_images")
    .select("path, role, alt_en, alt_am")
    .eq("project_id", p.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (imgError) throw new Error(`images: ${imgError.code}`);

  const title = pick(locale, p.title_en, p.title_am);
  const toImage = (i: {
    path: string;
    alt_en: string | null;
    alt_am: string | null;
  }): ProjectImage => ({
    src: mediaUrl(i.path) ?? "",
    alt: pick(locale, i.alt_en, i.alt_am) || title,
  });

  const rows = imgs ?? [];
  const before = rows.find((i) => i.role === "before");
  const after = rows.find((i) => i.role === "after");

  return {
    ...toSummary(p as Row, locale),
    description: pick(locale, p.description_en, p.description_am),
    before: before ? toImage(before) : null,
    after: after ? toImage(after) : null,
    gallery: rows.filter((i) => i.role === "gallery").map(toImage),
  };
}