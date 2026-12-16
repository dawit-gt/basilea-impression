"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { compressImage } from "@/lib/compress-image";
import { SHOWCASE_CATEGORIES, SHOWCASE_CATEGORY_LABEL } from "@/lib/showcase";
import { createItem } from "./actions";

const box = (error?: string) =>
  `w-full min-h-11 border bg-ink px-3 py-2 text-paper focus:border-gold ${
    error ? "border-[#ff9b8a]" : "border-hair"
  }`;

function Err({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="mt-1 text-sm text-[#ff9b8a]">
      {text}
    </p>
  ) : null;
}

export default function NewItemForm() {
  const router = useRouter();
  const [kind, setKind] = useState<"photo" | "video">("photo");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setErrors({});
    setDone(false);

    const form = e.currentTarget;
    const data = new FormData(form);
    const out = new FormData();
    for (const [k, v] of data.entries()) {
      if (k !== "file") out.set(k, v);
    }
    out.set("kind", kind);

    setBusy(true);
    try {
      const file = data.get("file");
      if (file instanceof File && file.size > 0) {
        try {
          out.set("file", await compressImage(file), "photo");
        } catch (err) {
          setErrors({
            file:
              err instanceof Error && err.message === "too-large"
                ? "This photo is still too large after compression. Try a smaller one."
                : "Could not read this file. Use JPEG, PNG or WebP photos.",
          });
          return;
        }
      }

      const res = await createItem(out);
      if (!res.ok) {
        setErrors(res.errors ?? {});
        setError(res.error ?? "");
        return;
      }
      form.reset();
      setDone(true);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 border border-hair p-6">
      <h2 className="text-[1.6rem]">Add to Showcase</h2>

      <div role="group" aria-label="Type" className="flex gap-2">
        {(["photo", "video"] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
            className={`min-h-11 px-6 text-xs font-semibold uppercase tracking-[0.16em] ${
              kind === k
                ? "bg-gold text-ink"
                : "border border-hair text-soft hover:text-gold"
            }`}
          >
            {k === "photo" ? "Photo" : "Video"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="n-titleEn" className="mb-1 block text-sm text-soft">Title (English) *</label>
          <input id="n-titleEn" name="titleEn" className={box(errors.titleEn)} />
          <Err text={errors.titleEn} />
        </div>
        <div>
          <label htmlFor="n-titleAm" className="mb-1 block text-sm text-soft">Title (Amharic)</label>
          <input id="n-titleAm" name="titleAm" lang="am" className={box(errors.titleAm)} />
          <Err text={errors.titleAm} />
        </div>
        <div>
          <label htmlFor="n-captionEn" className="mb-1 block text-sm text-soft">Caption (English)</label>
          <textarea id="n-captionEn" name="captionEn" rows={2} className={box(errors.captionEn)} />
          <Err text={errors.captionEn} />
        </div>
        <div>
          <label htmlFor="n-captionAm" className="mb-1 block text-sm text-soft">Caption (Amharic)</label>
          <textarea id="n-captionAm" name="captionAm" lang="am" rows={2} className={box(errors.captionAm)} />
          <Err text={errors.captionAm} />
        </div>
      </div>

      <div>
        <label htmlFor="n-category" className="mb-1 block text-sm text-soft">Category *</label>
        <select id="n-category" name="category" defaultValue="" className={box(errors.category)}>
          <option value="">Choose…</option>
          {SHOWCASE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{SHOWCASE_CATEGORY_LABEL[c]}</option>
          ))}
        </select>
        <Err text={errors.category} />
      </div>

      {kind === "video" && (
        <div>
          <label htmlFor="n-videoUrl" className="mb-1 block text-sm text-soft">YouTube or Vimeo link *</label>
          <input id="n-videoUrl" name="videoUrl" placeholder="https://www.youtube.com/watch?v=…" className={box(errors.videoUrl)} />
          <p className="mt-1 text-xs text-silver">The video must be public and allow embedding.</p>
          <Err text={errors.videoUrl} />
        </div>
      )}

      <div>
        <label htmlFor="n-file" className="mb-1 block text-sm text-soft">
          {kind === "photo" ? "Photo *" : "Thumbnail photo (optional for YouTube)"}
        </label>
        <input
          id="n-file"
          name="file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={box(errors.file)}
        />
        <Err text={errors.file} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="n-altEn" className="mb-1 block text-sm text-soft">Photo description for screen readers (English)</label>
          <input id="n-altEn" name="altEn" className={box(errors.altEn)} />
        </div>
        <div>
          <label htmlFor="n-altAm" className="mb-1 block text-sm text-soft">Photo description (Amharic)</label>
          <input id="n-altAm" name="altAm" lang="am" className={box(errors.altAm)} />
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-[#ff9b8a]">{error}</p>}
      {done && <p role="status" className="text-sm text-gold">Added as a draft. Publish it from the list below.</p>}

      <button
        type="submit"
        disabled={busy}
        className="min-h-12 bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
      >
        {busy ? "Saving…" : "Add item"}
      </button>
    </form>
  );
}