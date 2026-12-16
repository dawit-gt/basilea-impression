"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { UUID_RE } from "@/lib/admin-config";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_UPLOAD_BYTES, detectImage } from "@/lib/media";

export type UploadResult = { ok: boolean; error?: string };

const ROLES = ["cover", "gallery", "before", "after"] as const;
const MAX_GALLERY = 30;
const BUCKET = "media";

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function uploadImage(fd: FormData): Promise<UploadResult> {
  // Authorization is checked on the server for every upload
  const { supabase, user } = await requireAdmin();

  const projectId = str(fd, "projectId");
  const role = str(fd, "role");
  if (!UUID_RE.test(projectId) || !(ROLES as readonly string[]).includes(role)) {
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

  const { data: project } = await supabase
    .from("projects")
    .select("id, cover_path")
    .eq("id", projectId)
    .maybeSingle();
  if (!project) return { ok: false, error: "Project not found." };

  const admin = createAdminClient();

  let galleryCount = 0;
  let oldRows: { id: string; path: string }[] = [];

  if (role === "gallery") {
    const { count } = await supabase
      .from("project_images")
      .select("id", { count: "exact", head: true })
      .eq("project_id", projectId)
      .eq("role", "gallery");
    galleryCount = count ?? 0;
    if (galleryCount >= MAX_GALLERY) {
      return { ok: false, error: `A project can have up to ${MAX_GALLERY} gallery photos.` };
    }
  } else if (role === "before" || role === "after") {
    const { data } = await supabase
      .from("project_images")
      .select("id, path")
      .eq("project_id", projectId)
      .eq("role", role);
    oldRows = data ?? [];
  }

  // Generated filename: nothing the user typed is ever used in the path
  const path = `projects/${projectId}/${randomUUID()}.${kind === "jpeg" ? "jpg" : "webp"}`;

  const { error: upErr } = await admin.storage.from(BUCKET).upload(path, bytes, {
    contentType: kind === "jpeg" ? "image/jpeg" : "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (upErr) {
    console.error("storage upload failed", upErr.message);
    return { ok: false, error: "Upload failed. Please try again." };
  }

  let dbFailed = false;
  const oldFiles: string[] = [];

  if (role === "cover") {
    if (project.cover_path) oldFiles.push(project.cover_path);
    const { error } = await supabase
      .from("projects")
      .update({ cover_path: path })
      .eq("id", projectId);
    dbFailed = !!error;
  } else {
    const { error } = await supabase.from("project_images").insert({
      project_id: projectId,
      path,
      role,
      alt_en: altEn,
      alt_am: altAm,
      sort_order: role === "gallery" ? galleryCount : 0,
    });
    dbFailed = !!error;

    if (!dbFailed && oldRows.length) {
      await supabase
        .from("project_images")
        .delete()
        .in("id", oldRows.map((r) => r.id));
      oldFiles.push(...oldRows.map((r) => r.path));
    }
  }

  if (dbFailed) {
    await admin.storage.from(BUCKET).remove([path]);
    return { ok: false, error: "Could not save the image. Please try again." };
  }

  if (oldFiles.length) await admin.storage.from(BUCKET).remove(oldFiles);

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "upload_image",
    entity: "projects",
    entity_id: projectId,
    detail: { role },
  });

  refresh();
  return { ok: true };
}

export async function deleteImage(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "imageId");
  if (!UUID_RE.test(id)) return;

  const { data: img } = await supabase
    .from("project_images")
    .select("id, path, project_id")
    .eq("id", id)
    .maybeSingle();
  if (!img) return;

  const { error } = await supabase.from("project_images").delete().eq("id", id);
  if (error) return;

  await createAdminClient().storage.from(BUCKET).remove([img.path]);

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "delete_image",
    entity: "projects",
    entity_id: img.project_id,
  });
  refresh();
}

export async function removeCover(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "projectId");
  if (!UUID_RE.test(id)) return;

  const { data: p } = await supabase
    .from("projects")
    .select("id, cover_path")
    .eq("id", id)
    .maybeSingle();
  if (!p?.cover_path) return;

  const { error } = await supabase
    .from("projects")
    .update({ cover_path: null })
    .eq("id", id);
  if (error) return;

  await createAdminClient().storage.from(BUCKET).remove([p.cover_path]);

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "remove_cover",
    entity: "projects",
    entity_id: id,
  });
  refresh();
}

export async function deleteProject(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id) || str(fd, "confirm") !== "DELETE") return;

  // Only archived projects can be permanently deleted
  const { data: p } = await supabase
    .from("projects")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();
  if (!p || p.status !== "ARCHIVED") return;

  const admin = createAdminClient();
  const { data: files } = await admin.storage
    .from(BUCKET)
    .list(`projects/${id}`, { limit: 1000 });
  if (files?.length) {
    await admin.storage
      .from(BUCKET)
      .remove(files.map((f) => `projects/${id}/${f.name}`));
  }

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return;

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "delete_project",
    entity: "projects",
    entity_id: id,
  });

  refresh();
  redirect("/admin/projects?status=ARCHIVED");
}