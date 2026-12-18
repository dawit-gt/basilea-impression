"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { compressImage } from "@/lib/compress-image";
import { uploadSiteImage } from "./actions";

const box =
  "w-full min-h-11 border border-hair bg-ink px-3 py-2 text-sm text-paper focus:border-gold";

export default function SiteImageUploader({
  slot,
  multiple = false,
  label,
  buttonLabel,
}: {
  slot: "hero" | "who";
  multiple?: boolean;
  label: string;
  buttonLabel: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const data = new FormData(e.currentTarget);
    const files = (data.getAll("photos") as File[]).filter((f) => f.size > 0);
    if (files.length === 0) {
      setError("Choose at least one photo.");
      return;
    }

    for (let i = 0; i < files.length; i++) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const fd = new FormData();
        fd.set("slot", slot);
        fd.set("altEn", String(data.get("altEn") ?? ""));
        fd.set("altAm", String(data.get("altAm") ?? ""));
        fd.set("file", await compressImage(files[i]), "photo");
        const res = await uploadSiteImage(fd);
        if (!res.ok) {
          setError(res.error ?? "Upload failed.");
          break;
        }
      } catch (err) {
        setError(
          err instanceof Error && err.message === "too-large"
            ? "This photo is still too large after compression. Try a smaller one."
            : "Could not read this file. Use JPEG, PNG or WebP photos.",
        );
        break;
      }
    }

    setBusy("");
    formRef.current?.reset();
    router.refresh();
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-5 space-y-3">
      <div>
        <label className="mb-1 block text-sm text-soft">{label}</label>
        <input
          type="file"
          name="photos"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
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
      {busy && <p role="status" className="text-sm text-gold">{busy}</p>}
      <button
        type="submit"
        disabled={!!busy}
        className="min-h-11 bg-gold px-6 text-xs font-semibold uppercase tracking-[0.18em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
      >
        {busy ? "Please wait…" : buttonLabel}
      </button>
    </form>
  );
}