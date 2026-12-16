import { mediaUrl } from "@/lib/media";
import { deleteImage, removeCover } from "../media-actions";
import ImageUploader from "./ImageUploader";

type Img = { id: string; path: string; role: string; alt_en: string | null };

function Thumb({ path, alt }: { path: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={mediaUrl(path) ?? ""}
      alt={alt}
      loading="lazy"
      className="h-40 w-full object-cover"
    />
  );
}

const removeBtn =
  "mt-2 min-h-10 border border-hair px-4 text-xs font-semibold uppercase tracking-[0.16em] text-soft hover:border-[#ff9b8a] hover:text-[#ff9b8a]";

function Slot({
  title,
  hint,
  projectId,
  role,
  path,
  imageId,
}: {
  title: string;
  hint: string;
  projectId: string;
  role: "cover" | "before" | "after";
  path: string | null;
  imageId?: string;
}) {
  return (
    <div className="border border-hair p-5">
      <h3 className="text-[1.4rem]">{title}</h3>
      <p className="mb-3 text-xs text-silver">{hint}</p>

      {path ? (
        <div>
          <Thumb path={path} alt={`${title} photo`} />
          {role === "cover" ? (
            <form action={removeCover}>
              <input type="hidden" name="projectId" value={projectId} />
              <button type="submit" className={removeBtn}>Remove</button>
            </form>
          ) : (
            <form action={deleteImage}>
              <input type="hidden" name="imageId" value={imageId} />
              <button type="submit" className={removeBtn}>Remove</button>
            </form>
          )}
        </div>
      ) : (
        <p className="text-sm text-soft">Nothing uploaded yet.</p>
      )}

      <ImageUploader
        projectId={projectId}
        role={role}
        label={path ? "Replace photo" : "Choose a photo"}
      />
    </div>
  );
}

export default function MediaSection({
  projectId,
  coverPath,
  images,
}: {
  projectId: string;
  coverPath: string | null;
  images: Img[];
}) {
  const before = images.find((i) => i.role === "before");
  const after = images.find((i) => i.role === "after");
  const gallery = images.filter((i) => i.role === "gallery");

  return (
    <section className="mt-14 space-y-8">
      <h2 className="text-[1.9rem]">Photos</h2>

      <div className="grid gap-5 md:grid-cols-3">
        <Slot
          title="Cover"
          hint="Main image on the project card."
          projectId={projectId}
          role="cover"
          path={coverPath}
        />
        <Slot
          title="Before"
          hint="Optional. Needs an After photo to show the slider."
          projectId={projectId}
          role="before"
          path={before?.path ?? null}
          imageId={before?.id}
        />
        <Slot
          title="After"
          hint="Optional. Same angle as the Before photo works best."
          projectId={projectId}
          role="after"
          path={after?.path ?? null}
          imageId={after?.id}
        />
      </div>

      <div className="border border-hair p-5">
        <h3 className="text-[1.4rem]">Gallery</h3>
        <p className="mb-4 text-xs text-silver">
          Up to 30 photos. Photos are resized and compressed automatically.
        </p>

        {gallery.length === 0 ? (
          <p className="text-sm text-soft">No gallery photos yet.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.map((g) => (
              <li key={g.id}>
                <Thumb path={g.path} alt={g.alt_en ?? "Gallery photo"} />
                <form action={deleteImage}>
                  <input type="hidden" name="imageId" value={g.id} />
                  <button type="submit" className={removeBtn}>Delete</button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <ImageUploader
          projectId={projectId}
          role="gallery"
          multiple
          label="Choose one or more photos"
        />
      </div>
    </section>
  );
}