import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { mediaUrl } from "@/lib/media";
import { SHOWCASE_CATEGORY_LABEL, youtubeThumb } from "@/lib/showcase";
import NewItemForm from "./NewItemForm";
import { moveItem, setItemStatus } from "./actions";

export const metadata = { title: "Showcase" };

const small =
  "min-h-10 border border-hair px-3 text-xs font-semibold uppercase tracking-[0.14em] text-soft hover:border-gold hover:text-gold";

export default async function ShowcaseAdminPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("showcase_items")
    .select("id, kind, title_en, category, status, image_path, video_provider, video_id")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  const items = data ?? [];

  return (
    <div className="space-y-10">
      <h1 className="text-[2.4rem]">Showcase</h1>

      <NewItemForm />

      <section>
        <h2 className="mb-4 text-[1.6rem]">Items ({items.length})</h2>
        <p className="mb-4 text-sm text-silver">
          The order here is the order visitors see. Only published items are public.
        </p>

        {error ? (
          <p role="alert" className="border border-hair p-6 text-[#ff9b8a]">
            Could not load the list. Please refresh.
          </p>
        ) : items.length === 0 ? (
          <p className="border border-hair p-6 text-soft">Nothing here yet.</p>
        ) : (
          <ul className="divide-y divide-[rgba(208,176,80,0.28)] border border-hair">
            {items.map((it, i) => {
              const thumb =
                mediaUrl(it.image_path) ??
                (it.video_provider === "youtube" && it.video_id
                  ? youtubeThumb(it.video_id)
                  : null);
              return (
                <li key={it.id} className="flex flex-wrap items-center gap-4 p-4">
                  <div className="h-16 w-24 shrink-0 bg-graphite">
                    {thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>

                  <Link href={`/admin/showcase/${it.id}`} className="min-w-[160px] flex-1">
                    <span className="block">{it.title_en}</span>
                    <span className="text-sm text-silver">
                      {it.kind === "video" ? "Video" : "Photo"} ·{" "}
                      {SHOWCASE_CATEGORY_LABEL[it.category] ?? it.category}
                    </span>
                  </Link>

                  <span
                    className={`px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${
                      it.status === "PUBLISHED" ? "bg-gold text-ink" : "border border-hair text-soft"
                    }`}
                  >
                    {it.status === "PUBLISHED" ? "Published" : "Draft"}
                  </span>

                  <div className="flex flex-wrap gap-2">
                    <form action={moveItem}>
                      <input type="hidden" name="id" value={it.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" disabled={i === 0} aria-label={`Move ${it.title_en} up`} className={`${small} disabled:opacity-30`}>↑</button>
                    </form>
                    <form action={moveItem}>
                      <input type="hidden" name="id" value={it.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button type="submit" disabled={i === items.length - 1} aria-label={`Move ${it.title_en} down`} className={`${small} disabled:opacity-30`}>↓</button>
                    </form>
                    <form action={setItemStatus}>
                      <input type="hidden" name="id" value={it.id} />
                      <input type="hidden" name="status" value={it.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                      <button type="submit" className={small}>
                        {it.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}