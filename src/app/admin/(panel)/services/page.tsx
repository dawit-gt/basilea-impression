import { requireAdmin } from "@/lib/admin-auth";
import { mediaUrl } from "@/lib/media";
import { SERVICE_KEYS } from "@/lib/validation";
import ServiceImageUploader from "./ServiceImageUploader";
import { deleteServiceImage, updateServiceAlt } from "./actions";

export const metadata = { title: "Service photos" };

const LABEL: Record<string, string> = {
  architecture: "Architectural Design",
  interiors: "Interior Design",
  workshop: "Workshop & Craftsmanship",
  designBuild: "Design-Build (Turnkey)",
  consultation: "Consultation",
};

const small =
  "min-h-10 border border-hair px-3 text-xs font-semibold uppercase tracking-[0.14em] text-soft hover:border-gold hover:text-gold";
const field =
  "w-full min-h-11 border border-hair bg-ink px-3 py-2 text-sm text-paper focus:border-gold";

export default async function ServicePhotosPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("service_images")
    .select("service, image_path, alt_en, alt_am");
  const rows = new Map((data ?? []).map((r) => [r.service as string, r]));

  return (
    <div className="max-w-[900px] space-y-8">
      <div>
        <h1 className="text-[2.4rem]">Service photos</h1>
        <p className="mt-2 text-sm text-soft">
          One photo for each service on the Services page. Changes appear
          within a minute. Photos are resized and compressed automatically.
          Landscape photos fit best.
        </p>
      </div>

      {error && (
        <p role="alert" className="border border-hair p-6 text-[#ff9b8a]">
          Could not load the photos. Please refresh.
        </p>
      )}

      {SERVICE_KEYS.map((k, i) => {
        const row = rows.get(k);
        const url = row ? mediaUrl(row.image_path) : null;

        return (
          <section key={k} className="border border-hair p-6">
            <h2 className="mb-4 text-[1.6rem]">
              <span className="mr-3 text-deep">{String(i + 1).padStart(2, "0")}</span>
              {LABEL[k]}
            </h2>

            <div className="grid gap-5 md:grid-cols-[240px_1fr]">
              <div className="aspect-[4/3] bg-graphite">
                {url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <p className="flex h-full items-center justify-center p-4 text-center text-sm text-silver">
                    No photo yet
                  </p>
                )}
              </div>

              <div>
                <ServiceImageUploader service={k} hasImage={!!row} />
              </div>
            </div>

            {row && (
              <div className="mt-5 flex flex-wrap items-start gap-4">
                <details className="min-w-[260px] flex-1">
                  <summary className="min-h-10 cursor-pointer py-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                    Photo description (for screen readers and search)
                  </summary>
                  <form action={updateServiceAlt} className="mt-2 space-y-3">
                    <input type="hidden" name="service" value={k} />
                    <input name="altEn" defaultValue={row.alt_en ?? ""} maxLength={200} placeholder="English" aria-label="Description in English" className={field} />
                    <input name="altAm" lang="am" defaultValue={row.alt_am ?? ""} maxLength={200} placeholder="Amharic" aria-label="Description in Amharic" className={field} />
                    <button type="submit" className={small}>Save description</button>
                  </form>
                </details>

                <form action={deleteServiceImage}>
                  <input type="hidden" name="service" value={k} />
                  <button
                    type="submit"
                    className={`${small} hover:border-[#ff9b8a] hover:text-[#ff9b8a]`}
                  >
                    Delete photo
                  </button>
                </form>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}