import { createPublicClient } from "@/lib/supabase/public";
import { mediaUrl } from "@/lib/media";
import { embedUrl, youtubeThumb } from "@/lib/showcase";

const pick = (locale: string, en: string | null, am: string | null) =>
  ((locale === "am" && am ? am : en) ?? "").trim();

export type ShowcaseEntry = {
  id: string;
  kind: "photo" | "video";
  title: string;
  caption: string;
  category: string;
  thumb: string | null;
  thumbExternal: boolean;
  alt: string;
  embed: string | null;
};

export async function getShowcaseItems(
  locale: string,
): Promise<ShowcaseEntry[]> {
  const { data, error } = await createPublicClient()
    .from("showcase_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(120);
  if (error) throw new Error(`showcase: ${error.code}`);

  return (data ?? []).map((r) => {
    const own = mediaUrl(r.image_path);
    const yt =
      !own && r.video_provider === "youtube" && r.video_id
        ? youtubeThumb(r.video_id)
        : null;
    const title = pick(locale, r.title_en, r.title_am);

    return {
      id: r.id,
      kind: r.kind,
      title,
      caption: pick(locale, r.caption_en, r.caption_am),
      category: r.category,
      thumb: own ?? yt,
      thumbExternal: !own && !!yt,
      alt: pick(locale, r.alt_en, r.alt_am) || title,
      embed:
        r.kind === "video" && r.video_provider && r.video_id
          ? embedUrl(r.video_provider, r.video_id)
          : null,
    };
  });
}