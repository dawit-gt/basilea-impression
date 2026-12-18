import { requireAdmin } from "@/lib/admin-auth";
import { mediaUrl } from "@/lib/media";
import SiteImageUploader from "./SiteImageUploader";
import {
  deleteSiteImage,
  moveSiteImage,
  toggleSiteImage,
  updateSiteImageAlt,
} from "./actions";

export const metadata = { title: "Home images" };

const small =
  "min-h-10 border border-hair px-3 text-xs font-semibold uppercase tracking-[0.14em] text-soft hover:border-gold hover:text-gold";
const field =
  "w-full min-h-11 border border-hair bg-ink px-3 py-2 text-sm text-paper focus:border-gold";

type Row = {
  id: string;
  slot: string;
  image_path: string;
  alt_en: string | null;
  alt_am: string | null;
  active: boolean;
};

function ImageItem({
  row,
  index,
  total,
  movable,
}: {
  row: Row;
  index: number;
  total: number;
  movable: boolean;
}) {
  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mediaUrl(row.image_path) ?? ""}
          alt=""
          className="h-24 w-20 shrink-0 object-cover"
        />

        <div className="min-w-[140px] flex-1">
          <p>
            {movable ? `Photo ${index + 1}` : "Current photo"}
            <span
              className={`ml-3 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] ${
                row.active ? "bg-gold text-ink" : "border border-hair text-soft"
              }`}
            >
              {row.active ? "Shown" : "Hidden"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {movable && (
            <>
              <form action={moveSiteImage}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="direction" value="up" />
                <button type="submit" disabled={index === 0} aria-label={`Move photo ${index + 1} earlier`} className={`${small} disabled:opacity-30`}>↑</button>
              </form>
              <form action={moveSiteImage}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="direction" value="down" />
                <button type="submit" disabled={index === total - 1} aria-label={`Move photo ${index + 1} later`} className={`${small} disabled:opacity-30`}>↓</button>
              </form>
            </>
          )}
          <form action={toggleSiteImage}>
            <input type="hidden" name="id" value={row.id} />
            <button type="submit" className={small}>{row.active ? "Hide" : "Show"}</button>
          </form>
          <form action={deleteSiteImage}>
            <input type="hidden" name="id" value={row.id} />
            <button type="submit" className={`${small} hover:border-[#ff9b8a] hover:text-[#ff9b8a]`}>Delete</button>
          </form>
        </div>
      </div>

      <details className="mt-3">
        <summary className="min-h-10 cursor-pointer py-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
          Photo description (for screen readers and search)
        </summary>
        <form action={updateSiteImageAlt} className="mt-2 space-y-3">
          <input type="hidden" name="id" value={row.id} />
          <input name="altEn" defaultValue={row.alt_en ?? ""} maxLength={200} placeholder="English" aria-label="Description in English" className={field} />
          <input name="altAm" lang="am" defaultValue={row.alt_am ?? ""} maxLength={200} placeholder="Amharic" aria-label="Description in Amharic" className={field} />
          <button type="submit" className={small}>Save description</button>
        </form>
      </details>
    </li>
  );
}

export default async function HomeImagesPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("site_images")
    .select("id, slot, image_path, alt_en, alt_am, active")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const rows = (data ?? []) as Row[];
  const hero = rows.filter((r) => r.slot === "hero");
  const who = rows.filter((r) => r.slot === "who");

  return (
    <div className="max-w-[900px] space-y-12">
      <div>
        <h1 className="text-[2.4rem]">Home images</h1>
        <p className="mt-2 text-sm text-soft">
          Photos on the Home page. Changes appear within a minute. Photos are
          resized and compressed automatically. Tall (portrait) photos fit best.
        </p>
      </div>

      {error && (
        <p role="alert" className="border border-hair p-6 text-[#ff9b8a]">
          Could not load the images. Please refresh.
        </p>
      )}

      <section>
        <h2 className="mb-1 text-[1.8rem]">Top slideshow</h2>
        <p className="mb-4 text-sm text-silver">
          Up to 6 photos beside the main headline. They change every 6 seconds.
          With one photo, it stays still. With none, the headline fills the
          width. The order here is the order visitors see.
        </p>

        {hero.length === 0 ? (
          <p className="border border-hair p-6 text-soft">No photos yet.</p>
        ) : (
          <ul className="divide-y divide-[rgba(208,176,80,0.28)] border border-hair">
            {hero.map((r, i) => (
              <ImageItem key={r.id} row={r} index={i} total={hero.length} movable />
            ))}
          </ul>
        )}

        {hero.length < 6 ? (
          <SiteImageUploader
            slot="hero"
            multiple
            label={`Add photos (${6 - hero.length} more allowed)`}
            buttonLabel="Upload"
          />
        ) : (
          <p className="mt-4 text-sm text-silver">
            The slideshow is full. Delete a photo to add another.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-[1.8rem]">“Who we are” photo</h2>
        <p className="mb-4 text-sm text-silver">
          One photo shown beside the company introduction. Uploading a new one
          replaces it.
        </p>

        {who.length === 0 ? (
          <p className="border border-hair p-6 text-soft">No photo yet.</p>
        ) : (
          <ul className="border border-hair">
            {who.map((r) => (
              <ImageItem key={r.id} row={r} index={0} total={1} movable={false} />
            ))}
          </ul>
        )}

        <SiteImageUploader
          slot="who"
          label={who.length ? "Replace photo" : "Choose a photo"}
          buttonLabel={who.length ? "Replace" : "Upload"}
        />
      </section>
    </div>
  );
}