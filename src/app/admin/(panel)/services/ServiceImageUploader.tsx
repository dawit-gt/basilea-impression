"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { compressImage } from "@/lib/compress-image";
import { uploadServiceImage } from "./actions";

const box =
  "w-full min-h-11 border border-hair bg-ink px-3 py-2 text-sm text-paper focus:border-gold";

export default function ServiceImageUploader({
  service,
  hasImage,
}: {
  service: string;
  hasImage: boolean;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a photo.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("service", service);
      fd.set("altEn", String(data.get("altEn") ?? ""));
      fd.set("altAm", String(data.get("altAm") ?? ""));
      fd.set("file", await compressImage(file), "photo");

      const res = await uploadServiceImage(fd);
      if (!res.ok) {
        setError(res.error ?? "Upload failed.");
        return;
      }
      form.reset();
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && err.message === "too-large"
          ? "This photo is still too large after compression. Try a smaller one."
          : "Could not read this file. Use JPEG, PNG or WebP photos.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3">
      <div>
        <label htmlFor={`file-${service}`} className="mb-1 block text-sm text-soft">
          {hasImage ? "Replace photo" : "Choose a photo"}
        </label>
        <input
          ref={inputRef}
          id={`file-${service}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={box}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="altEn"
          maxLength={200}
          placeholder="Photo description, English (optional)"
          aria-label="Photo description in English"
          className={box}
        />
        <input
          name="altAm"
          lang="am"
          maxLength={200}
          placeholder="Photo description, Amharic (optional)"
          aria-label="Photo description in Amharic"
          className={box}
        />
      </div>
      {error && <p role="alert" className="text-sm text-[#ff9b8a]">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="min-h-11 bg-gold px-6 text-xs font-semibold uppercase tracking-[0.18em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
      >
        {busy ? "Uploading…" : hasImage ? "Replace" : "Upload"}
      </button>
    </form>
  );
}