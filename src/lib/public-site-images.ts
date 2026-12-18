import { createPublicClient } from "@/lib/supabase/public";
import { mediaUrl } from "@/lib/media";

export type SiteImage = { src: string; alt: string };

type Row = {
  slot: string;
  image_path: string;
  alt_en: string | null;
  alt_am: string | null;
};

export async function getSiteImages(locale: string) {
  const { data, error } = await createPublicClient()
    .from("site_images")
    .select("slot, image_path, alt_en, alt_am")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(`site_images: ${error.code}`);

  const toImage = (r: Row): SiteImage => ({
    src: mediaUrl(r.image_path) ?? "",
    alt: ((locale === "am" && r.alt_am ? r.alt_am : r.alt_en) ?? "").trim(),
  });

  const rows = (data ?? []) as Row[];
  const who = rows.find((r) => r.slot === "who");

  return {
    hero: rows.filter((r) => r.slot === "hero").map(toImage),
    who: who ? toImage(who) : null,
  };
}