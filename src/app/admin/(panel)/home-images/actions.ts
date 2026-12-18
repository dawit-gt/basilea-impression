"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { UUID_RE } from "@/lib/admin-config";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_UPLOAD_BYTES, detectImage } from "@/lib/media";

const BUCKET = "media";
const MAX_HERO = 6;

export type SiteImageResult = { ok: boolean; error?: string };

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function uploadSiteImage(fd: FormData): Promise<SiteImageResult> {
  const { supabase, user } = await requireAdmin();

  const slot = str(fd, "slot");
  if (slot !== "hero" && slot !== "who") {
    return { ok: false, error: "Invalid request." };
  }

  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Choose an image." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "The image is too large (maximum 2.5 MB)." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImage(bytes);
  if (!kind) {
    return { ok: false, error: "Unsupported file. Use JPEG, PNG or WebP photos." };
  }

  const altEn = str(fd, "altEn").trim().slice(0, 200) || null;
  const altAm = str(fd, "altAm").trim().slice(0, 200) || null;

  const { data: existing } = await supabase
    .from("site_images")
    .select("id, image_path, sort_order")
    .eq("slot", slot)
    .order("sort_order", { ascending: true });
  const rows = existing ?? [];

  if (slot === "hero" && rows.length >= MAX_HERO) {
    return { ok: false, error: `The slideshow can have up to ${MAX_HERO} photos.` };
  }

  // Generated filename: nothing the user typed is used in the path
  const path = `site/${slot}/${randomUUID()}.${kind === "jpeg" ? "jpg" : "webp"}`;
  const admin = createAdminClient();

  const { error: upErr } = await admin.storage.from(BUCKET).upload(path, bytes, {
    contentType: kind === "jpeg" ? "image/jpeg" : "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (upErr) {
    console.error("site image upload failed", upErr.message);
    return { ok: false, error: "Upload failed. Please try again." };
  }

  const sort =
    slot === "hero" && rows.length
      ? Math.max(...rows.map((r) => r.sort_order as number)) + 1
      : 0;

  const { error } = await supabase.from("site_images").insert({
    slot,
    image_path: path,
    alt_en: altEn,
    alt_am: altAm,
    sort_order: sort,
  });
  if (error) {
    await admin.storage.from(BUCKET).remove([path]);
    return { ok: false, error: "Could not save the image. Please try again." };
  }

  // "Who we are" holds one photo: the new one replaces the old
  if (slot === "who" && rows.length) {
    await supabase
      .from("site_images")
      .delete()
      .in("id", rows.map((r) => r.id as string));
    await admin.storage.from(BUCKET).remove(rows.map((r) => r.image_path as string));
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "upload_site_image",
    entity: "site_images",
    detail: { slot },
  });
  refresh();
  return { ok: true };
}

export async function moveSiteImage(fd: FormData) {
  const { supabase } = await requireAdmin();

  const id = str(fd, "id");
  const dir = str(fd, "direction");
  if (!UUID_RE.test(id) || !["up", "down"].includes(dir)) return;

  const { data: row } = await supabase
    .from("site_images")
    .select("id, slot")
    .eq("id", id)
    .maybeSingle();
  if (!row) return;

  const { data } = await supabase
    .from("site_images")
    .select("id")
    .eq("slot", row.slot)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  const ids = (data ?? []).map((r) => r.id as string);

  const i = ids.indexOf(id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];

  await Promise.all(
    ids.map((rid, n) =>
      supabase.from("site_images").update({ sort_order: n }).eq("id", rid),
    ),
  );
  refresh();
}

export async function toggleSiteImage(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id)) return;

  const { data: row } = await supabase
    .from("site_images")
    .select("id, active")
    .eq("id", id)
    .maybeSingle();
  if (!row) return;

  const { error } = await supabase
    .from("site_images")
    .update({ active: !row.active })
    .eq("id", id);
  if (!error) {
    await supabase.from("audit_events").insert({
      actor_id: user.id,
      action: "toggle_site_image",
      entity: "site_images",
      entity_id: id,
    });
  }
  refresh();
}

export async function updateSiteImageAlt(fd: FormData) {
  const { supabase } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id)) return;

  await supabase
    .from("site_images")
    .update({
      alt_en: str(fd, "altEn").trim().slice(0, 200) || null,
      alt_am: str(fd, "altAm").trim().slice(0, 200) || null,
    })
    .eq("id", id);
  refresh();
}

export async function deleteSiteImage(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id)) return;

  const { data: row } = await supabase
    .from("site_images")
    .select("id, image_path")
    .eq("id", id)
    .maybeSingle();
  if (!row) return;

  const { error } = await supabase.from("site_images").delete().eq("id", id);
  if (error) return;

  await createAdminClient().storage.from(BUCKET).remove([row.image_path]);

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "delete_site_image",
    entity: "site_images",
    entity_id: id,
  });
  refresh();
}