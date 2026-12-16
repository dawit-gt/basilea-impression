"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { compressImage } from "@/lib/compress-image";
import { replaceImage } from "../actions";

export default function ReplaceImage({
  id,
  label,
}: {
  id: string;
  label: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a photo.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("id", id);
      fd.set("file", await compressImage(file), "photo");
      const res = await replaceImage(fd);
      if (!res.ok) {
        setError(res.error ?? "Upload failed.");
        return;
      }
      if (inputRef.current) inputRef.current.value = "";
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
      <label htmlFor="replace" className="block text-sm text-soft">{label}</label>
      <input
        ref={inputRef}
        id="replace"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="w-full min-h-11 border border-hair bg-ink px-3 py-2 text-sm text-paper"
      />
      {error && <p role="alert" className="text-sm text-[#ff9b8a]">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="min-h-11 border border-gold px-5 text-xs font-semibold uppercase tracking-[0.18em] text-gold hover:bg-gold hover:text-ink disabled:opacity-60"
      >
        {busy ? "Uploading…" : "Upload"}
      </button>
    </form>
  );
}