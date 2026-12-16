import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { UUID_RE } from "@/lib/admin-config";
import { mediaUrl } from "@/lib/media";
import { youtubeThumb } from "@/lib/showcase";
import { deleteItem } from "../actions";
import EditForm from "./EditForm";
import ReplaceImage from "./ReplaceImage";

export default async function EditShowcasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { supabase } = await requireAdmin();
  const { data: it } = await supabase
    .from("showcase_items")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!it) notFound();

  const thumb =
    mediaUrl(it.image_path) ??
    (it.video_provider === "youtube" && it.video_id
      ? youtubeThumb(it.video_id)
      : null);

  const videoUrl =
    it.video_provider === "youtube"
      ? `https://www.youtube.com/watch?v=${it.video_id}`
      : it.video_provider === "vimeo"
        ? `https://vimeo.com/${it.video_id}`
        : "";

  const initial: Record<string, string> = {
    titleEn: it.title_en ?? "",
    titleAm: it.title_am ?? "",
    captionEn: it.caption_en ?? "",
    captionAm: it.caption_am ?? "",
    category: it.category,
    altEn: it.alt_en ?? "",
    altAm: it.alt_am ?? "",
    videoUrl,
  };

  return (
    <div className="max-w-[900px]">
      <Link
        href="/admin/showcase"
        className="text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
      >
        ← Showcase
      </Link>

      <h1 className="mb-1 mt-5 text-[2.4rem]">{it.title_en}</h1>
      <p className="mb-8 text-sm text-silver">
        {it.kind === "video" ? "Video" : "Photo"} ·{" "}
        {it.status === "PUBLISHED" ? "Published" : "Draft"}. Publish or
        unpublish from the list.
      </p>

      <div className="mb-8 grid gap-6 md:grid-cols-[260px_1fr]">
        <div>
          <div className="aspect-[4/3] bg-graphite">
            {thumb && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumb} alt="" className="h-full w-full object-cover" />
            )}
          </div>
        </div>
        <ReplaceImage
          id={id}
          label={it.kind === "photo" ? "Replace photo" : "Add or replace thumbnail"}
        />
      </div>

      <EditForm id={id} kind={it.kind} initial={initial} />

      <section className="mt-12 border border-[#ff9b8a] p-6">
        <h2 className="text-[1.6rem]">Delete permanently</h2>
        <p className="mb-4 mt-2 text-sm text-soft">
          This removes the item and its photo. It cannot be undone. Type DELETE
          to confirm. To hide it without deleting, use Unpublish instead.
        </p>
        <form action={deleteItem} className="flex flex-wrap gap-3">
          <input type="hidden" name="id" value={id} />
          <input
            name="confirm"
            required
            pattern="DELETE"
            autoComplete="off"
            aria-label="Type DELETE to confirm"
            className="min-h-12 border border-hair bg-ink px-4 text-paper focus:border-[#ff9b8a]"
          />
          <button
            type="submit"
            className="min-h-12 border border-[#ff9b8a] px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff9b8a] hover:bg-[#ff9b8a] hover:text-ink"
          >
            Delete item
          </button>
        </form>
      </section>
    </div>
  );
}