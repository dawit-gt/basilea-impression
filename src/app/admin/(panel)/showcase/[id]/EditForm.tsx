"use client";

import { useActionState } from "react";
import { SHOWCASE_CATEGORIES, SHOWCASE_CATEGORY_LABEL } from "@/lib/showcase";
import { updateItem, type ItemResult } from "../actions";

const box = (error?: string) =>
  `w-full min-h-11 border bg-ink px-3 py-2 text-paper focus:border-gold ${
    error ? "border-[#ff9b8a]" : "border-hair"
  }`;

export default function EditForm({
  id,
  kind,
  initial,
}: {
  id: string;
  kind: string;
  initial: Record<string, string>;
}) {
  const [state, action, pending] = useActionState<ItemResult, FormData>(
    updateItem,
    { ok: false },
  );
  const e = state.errors ?? {};

  const err = (k: string) =>
    e[k] ? (
      <p role="alert" className="mt-1 text-sm text-[#ff9b8a]">{e[k]}</p>
    ) : null;

  return (
    <form action={action} className="space-y-5 border border-hair p-6">
      <input type="hidden" name="id" value={id} />

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="titleEn" className="mb-1 block text-sm text-soft">Title (English) *</label>
          <input id="titleEn" name="titleEn" defaultValue={initial.titleEn} className={box(e.titleEn)} />
          {err("titleEn")}
        </div>
        <div>
          <label htmlFor="titleAm" className="mb-1 block text-sm text-soft">Title (Amharic)</label>
          <input id="titleAm" name="titleAm" lang="am" defaultValue={initial.titleAm} className={box(e.titleAm)} />
          {err("titleAm")}
        </div>
        <div>
          <label htmlFor="captionEn" className="mb-1 block text-sm text-soft">Caption (English)</label>
          <textarea id="captionEn" name="captionEn" rows={3} defaultValue={initial.captionEn} className={box(e.captionEn)} />
          {err("captionEn")}
        </div>
        <div>
          <label htmlFor="captionAm" className="mb-1 block text-sm text-soft">Caption (Amharic)</label>
          <textarea id="captionAm" name="captionAm" lang="am" rows={3} defaultValue={initial.captionAm} className={box(e.captionAm)} />
          {err("captionAm")}
        </div>
      </div>

      <div>
        <label htmlFor="category" className="mb-1 block text-sm text-soft">Category *</label>
        <select id="category" name="category" defaultValue={initial.category} className={box(e.category)}>
          {SHOWCASE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{SHOWCASE_CATEGORY_LABEL[c]}</option>
          ))}
        </select>
        {err("category")}
      </div>

      {kind === "video" && (
        <div>
          <label htmlFor="videoUrl" className="mb-1 block text-sm text-soft">YouTube or Vimeo link *</label>
          <input id="videoUrl" name="videoUrl" defaultValue={initial.videoUrl} className={box(e.videoUrl)} />
          {err("videoUrl")}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="altEn" className="mb-1 block text-sm text-soft">Photo description (English)</label>
          <input id="altEn" name="altEn" defaultValue={initial.altEn} className={box(e.altEn)} />
        </div>
        <div>
          <label htmlFor="altAm" className="mb-1 block text-sm text-soft">Photo description (Amharic)</label>
          <input id="altAm" name="altAm" lang="am" defaultValue={initial.altAm} className={box(e.altAm)} />
        </div>
      </div>

      {state.error && <p role="alert" className="text-sm text-[#ff9b8a]">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-gold">Saved.</p>}

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}