"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MAX_UPLOAD_BYTES } from "@/lib/media";
import { uploadImage } from "../media-actions";

async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const toBlob = (type: string, q: number) =>
    new Promise<Blob | null>((res) => canvas.toBlob(res, type, q));

  for (const quality of [0.82, 0.65, 0.5]) {
    let blob = await toBlob("image/webp", quality);
    if (!blob || blob.type !== "image/webp") {
      blob = await toBlob("image/jpeg", quality);
    }
    if (blob && blob.size <= MAX_UPLOAD_BYTES) return blob;
  }
  throw new Error("too-large");
}

export default function ImageUploader({
  projectId,
  role,
  multiple = false,
  label,
}: {
  projectId: string;
  role: "cover" | "gallery" | "before" | "after";
  multiple?: boolean;
  label: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const files = (data.getAll("photos") as File[]).filter((f) => f.size > 0);
    if (files.length === 0) {
      setError("Choose at least one photo.");
      return;
    }

    for (let i = 0; i < files.length; i++) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const blob = await compress(files[i]);
        const fd = new FormData();
        fd.set("projectId", projectId);
        fd.set("role", role);
        fd.set("altEn", String(data.get("altEn") ?? ""));
        fd.set("altAm", String(data.get("altAm") ?? ""));
        fd.set("file", blob, "photo");
        const result = await uploadImage(fd);
        if (!result.ok) {
          setError(result.error ?? "Upload failed.");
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

  const box =
    "w-full min-h-11 border border-hair bg-ink px-3 py-2 text-sm text-paper focus:border-gold";

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-4 space-y-3">
      <div>
        <label className="mb-1 block text-xs text-silver">{label}</label>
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
      {error && (
        <p role="alert" className="text-sm text-[#ff9b8a]">
          {error}
        </p>
      )}
      {busy && (
        <p role="status" className="text-sm text-gold">
          {busy}
        </p>
      )}
      <button
        type="submit"
        disabled={!!busy}
        className="min-h-11 border border-gold px-5 text-xs font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold hover:text-ink disabled:opacity-60"
      >
        {busy ? "Please wait…" : "Upload"}
      </button>
    </form>
  );
}