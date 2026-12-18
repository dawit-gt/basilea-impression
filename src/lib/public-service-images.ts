import { createPublicClient } from "@/lib/supabase/public";
import { mediaUrl } from "@/lib/media";

export type ServiceImage = { src: string; alt: string };

export async function getServiceImages(
  locale: string,
): Promise<Record<string, ServiceImage>> {
  const { data, error } = await createPublicClient()
    .from("service_images")
    .select("service, image_path, alt_en, alt_am");
  if (error) throw new Error(`service_images: ${error.code}`);

  const out: Record<string, ServiceImage> = {};
  for (const r of data ?? []) {
    const src = mediaUrl(r.image_path);
    if (!src) continue;
    out[r.service] = {
      src,
      alt: ((locale === "am" && r.alt_am ? r.alt_am : r.alt_en) ?? "").trim(),
    };
  }
  return out;
}