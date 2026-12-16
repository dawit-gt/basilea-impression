"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { ZodError } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { UUID_RE } from "@/lib/admin-config";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_UPLOAD_BYTES, detectImage } from "@/lib/media";
import { parseVideoUrl, showcaseSchema } from "@/lib/showcase";

const BUCKET = "media";

export type ItemResult = {
  ok: boolean;
  error?: string;
  errors?: Record<string, string>;
};

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
}

function toErrors(error: ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

async function saveImage(
  file: File,
  itemId: string,
): Promise<{ path?: string; error?: string }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "The image is too large (maximum 2.5 MB)." };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImage(bytes);
  if (!kind) {
    return { error: "Unsupported file. Use JPEG, PNG or WebP photos." };
  }
  // Generated filename: nothing the user typed is used in the path
  const path = `showcase/${itemId}/${randomUUID()}.${kind === "jpeg" ? "jpg" : "webp"}`;
  const { error } = await createAdminClient()
    .storage.from(BUCKET)
    .upload(path, bytes, {
      contentType: kind === "jpeg" ? "image/jpeg" : "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });
  if (error) {
    console.error("showcase upload failed", error.message);
    return { error: "Upload failed. Please try again." };
  }
  return { path };
}

function readFields(fd: FormData, kind: string) {
  return {
    kind,
    titleEn: str(fd, "titleEn"),
    titleAm: str(fd, "titleAm"),
    captionEn: str(fd, "captionEn"),
    captionAm: str(fd, "captionAm"),
    category: str(fd, "category"),
    altEn: str(fd, "altEn"),
    altAm: str(fd, "altAm"),
    videoUrl: str(fd, "videoUrl"),
  };
}

export async function createItem(fd: FormData): Promise<ItemResult> {
  const { supabase, user } = await requireAdmin();

  const parsed = showcaseSchema.safeParse(readFields(fd, str(fd, "kind")));
  if (!parsed.success) return { ok: false, errors: toErrors(parsed.error) };
  const d = parsed.data;

  const file = fd.get("file");
  const hasFile = file instanceof File && file.size > 0;

  let video: ReturnType<typeof parseVideoUrl> = null;
  if (d.kind === "video") {
    video = parseVideoUrl(d.videoUrl);
    if (!video) {
      return {
        ok: false,
        errors: { videoUrl: "Paste a valid YouTube or Vimeo link." },
      };
    }
  } else if (!hasFile) {
    return { ok: false, errors: { file: "Choose a photo." } };
  }

  const id = randomUUID();
  let imagePath: string | null = null;
  if (hasFile) {
    const saved = await saveImage(file, id);
    if (saved.error) return { ok: false, errors: { file: saved.error } };
    imagePath = saved.path ?? null;
  }

  // New items go to the top of the list
  const { data: first } = await supabase
    .from("showcase_items")
    .select("sort_order")
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("showcase_items").insert({
    id,
    kind: d.kind,
    title_en: d.titleEn,
    title_am: d.titleAm || null,
    caption_en: d.captionEn || null,
    caption_am: d.captionAm || null,
    category: d.category,
    image_path: imagePath,
    alt_en: d.altEn || null,
    alt_am: d.altAm || null,
    video_provider: video?.provider ?? null,
    video_id: video?.id ?? null,
    sort_order: (first?.sort_order ?? 1) - 1,
  });

  if (error) {
    if (imagePath) {
      await createAdminClient().storage.from(BUCKET).remove([imagePath]);
    }
    return { ok: false, error: "Could not save. Please try again." };
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "create_showcase",
    entity: "showcase_items",
    entity_id: id,
    detail: { kind: d.kind },
  });
  refresh();
  return { ok: true };
}

export async function updateItem(
  _prev: ItemResult,
  fd: FormData,
): Promise<ItemResult> {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id)) return { ok: false, error: "Invalid item." };

  const { data: item } = await supabase
    .from("showcase_items")
    .select("id, kind")
    .eq("id", id)
    .maybeSingle();
  if (!item) return { ok: false, error: "Item not found." };

  const parsed = showcaseSchema.safeParse(readFields(fd, item.kind));
  if (!parsed.success) return { ok: false, errors: toErrors(parsed.error) };
  const d = parsed.data;

  const patch: Record<string, unknown> = {
    title_en: d.titleEn,
    title_am: d.titleAm || null,
    caption_en: d.captionEn || null,
    caption_am: d.captionAm || null,
    category: d.category,
    alt_en: d.altEn || null,
    alt_am: d.altAm || null,
  };

  if (item.kind === "video") {
    const video = parseVideoUrl(d.videoUrl);
    if (!video) {
      return {
        ok: false,
        errors: { videoUrl: "Paste a valid YouTube or Vimeo link." },
      };
    }
    patch.video_provider = video.provider;
    patch.video_id = video.id;
  }

  const { error } = await supabase
    .from("showcase_items")
    .update(patch)
    .eq("id", id);
  if (error) return { ok: false, error: "Could not save. Please try again." };

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "edit_showcase",
    entity: "showcase_items",
    entity_id: id,
  });
  refresh();
  return { ok: true };
}

export async function replaceImage(fd: FormData): Promise<ItemResult> {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id)) return { ok: false, error: "Invalid item." };

  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Choose an image." };
  }

  const { data: item } = await supabase
    .from("showcase_items")
    .select("id, image_path")
    .eq("id", id)
    .maybeSingle();
  if (!item) return { ok: false, error: "Item not found." };

  const saved = await saveImage(file, id);
  if (saved.error || !saved.path) {
    return { ok: false, error: saved.error ?? "Upload failed." };
  }

  const { error } = await supabase
    .from("showcase_items")
    .update({ image_path: saved.path })
    .eq("id", id);
  if (error) {
    await createAdminClient().storage.from(BUCKET).remove([saved.path]);
    return { ok: false, error: "Could not save the image." };
  }

  if (item.image_path) {
    await createAdminClient().storage.from(BUCKET).remove([item.image_path]);
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "replace_showcase_image",
    entity: "showcase_items",
    entity_id: id,
  });
  refresh();
  return { ok: true };
}

export async function setItemStatus(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  const status = str(fd, "status");
  if (!UUID_RE.test(id) || !["DRAFT", "PUBLISHED"].includes(status)) return;

  const patch: Record<string, unknown> = { status };
  if (status === "PUBLISHED") patch.published_at = new Date().toISOString();

  const { error } = await supabase
    .from("showcase_items")
    .update(patch)
    .eq("id", id);
  if (!error) {
    await supabase.from("audit_events").insert({
      actor_id: user.id,
      action: "set_showcase_status",
      entity: "showcase_items",
      entity_id: id,
      detail: { status },
    });
  }
  refresh();
}

export async function moveItem(fd: FormData) {
  const { supabase } = await requireAdmin();

  const id = str(fd, "id");
  const dir = str(fd, "direction");
  if (!UUID_RE.test(id) || !["up", "down"].includes(dir)) return;

  const { data } = await supabase
    .from("showcase_items")
    .select("id")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  const ids = (data ?? []).map((r) => r.id as string);

  const i = ids.indexOf(id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];

  await Promise.all(
    ids.map((rowId, n) =>
      supabase.from("showcase_items").update({ sort_order: n }).eq("id", rowId),
    ),
  );
  refresh();
}

export async function deleteItem(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id) || str(fd, "confirm") !== "DELETE") return;

  const { data: item } = await supabase
    .from("showcase_items")
    .select("id, image_path")
    .eq("id", id)
    .maybeSingle();
  if (!item) return;

  const { error } = await supabase.from("showcase_items").delete().eq("id", id);
  if (error) return;

  if (item.image_path) {
    await createAdminClient().storage.from(BUCKET).remove([item.image_path]);
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "delete_showcase",
    entity: "showcase_items",
    entity_id: id,
  });
  refresh();
  redirect("/admin/showcase");
}