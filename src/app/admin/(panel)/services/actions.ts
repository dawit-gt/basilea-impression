"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_UPLOAD_BYTES, detectImage } from "@/lib/media";
import { SERVICE_KEYS } from "@/lib/validation";

const BUCKET = "media";

export type ServiceImageResult = { ok: boolean; error?: string };

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
}

function isService(v: string) {
  return (SERVICE_KEYS as readonly string[]).includes(v);
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function uploadServiceImage(
  fd: FormData,
): Promise<ServiceImageResult> {
  const { supabase, user } = await requireAdmin();

  const service = str(fd, "service");
  if (!isService(service)) return { ok: false, error: "Invalid request." };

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

  const { data: existing } = await supabase
    .from("service_images")
    .select("image_path, alt_en, alt_am")
    .eq("service", service)
    .maybeSingle();

  // Replacing a photo without typing new descriptions keeps the old ones
  const altEn =
    str(fd, "altEn").trim().slice(0, 200) || existing?.alt_en || null;
  const altAm =
    str(fd, "altAm").trim().slice(0, 200) || existing?.alt_am || null;

  // Generated filename: nothing the user typed is used in the path
  const path = `services/${service}/${randomUUID()}.${kind === "jpeg" ? "jpg" : "webp"}`;
  const admin = createAdminClient();

  const { error: upErr } = await admin.storage.from(BUCKET).upload(path, bytes, {
    contentType: kind === "jpeg" ? "image/jpeg" : "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (upErr) {
    console.error("service image upload failed", upErr.message);
    return { ok: false, error: "Upload failed. Please try again." };
  }

  const { error } = await supabase
    .from("service_images")
    .upsert(
      { service, image_path: path, alt_en: altEn, alt_am: altAm },
      { onConflict: "service" },
    );
  if (error) {
    await admin.storage.from(BUCKET).remove([path]);
    return { ok: false, error: "Could not save the image. Please try again." };
  }

  if (existing?.image_path) {
    await admin.storage.from(BUCKET).remove([existing.image_path]);
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "upload_service_image",
    entity: "service_images",
    detail: { service },
  });
  refresh();
  return { ok: true };
}

export async function updateServiceAlt(fd: FormData) {
  const { supabase } = await requireAdmin();

  const service = str(fd, "service");
  if (!isService(service)) return;

  await supabase
    .from("service_images")
    .update({
      alt_en: str(fd, "altEn").trim().slice(0, 200) || null,
      alt_am: str(fd, "altAm").trim().slice(0, 200) || null,
    })
    .eq("service", service);
  refresh();
}

export async function deleteServiceImage(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const service = str(fd, "service");
  if (!isService(service)) return;

  const { data: row } = await supabase
    .from("service_images")
    .select("image_path")
    .eq("service", service)
    .maybeSingle();
  if (!row) return;

  const { error } = await supabase
    .from("service_images")
    .delete()
    .eq("service", service);
  if (error) return;

  await createAdminClient().storage.from(BUCKET).remove([row.image_path]);

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "delete_service_image",
    entity: "service_images",
    detail: { service },
  });
  refresh();
}