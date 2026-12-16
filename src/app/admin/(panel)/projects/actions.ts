"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { ZodError } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { UUID_RE } from "@/lib/admin-config";
import { PROJECT_STATUSES, projectSchema, slugify } from "@/lib/projects";

export type ProjectFormState = {
  error?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
}

function readForm(fd: FormData) {
  return {
    titleEn: str(fd, "titleEn"),
    titleAm: str(fd, "titleAm"),
    summaryEn: str(fd, "summaryEn"),
    summaryAm: str(fd, "summaryAm"),
    descriptionEn: str(fd, "descriptionEn"),
    descriptionAm: str(fd, "descriptionAm"),
    category: str(fd, "category"),
    location: str(fd, "location"),
    year: str(fd, "year"),
    slug: str(fd, "slug"),
    featured: fd.get("featured") === "on",
  };
}

function keep(raw: ReturnType<typeof readForm>) {
  const { featured, ...rest } = raw;
  return { ...rest, featured: featured ? "on" : "" } as Record<string, string>;
}

function toErrors(error: ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

type Parsed = ReturnType<typeof projectSchema.parse>;

function toRow(d: Parsed) {
  return {
    title_en: d.titleEn,
    title_am: d.titleAm || null,
    summary_en: d.summaryEn || null,
    summary_am: d.summaryAm || null,
    description_en: d.descriptionEn || null,
    description_am: d.descriptionAm || null,
    category: d.category,
    location: d.location || null,
    year: d.year ? Number(d.year) : null,
    featured: d.featured,
  };
}

const SLUG_TAKEN = "That web address is already used. Try another.";

export async function createProject(
  _prev: ProjectFormState,
  fd: FormData,
): Promise<ProjectFormState> {
  const { supabase, user } = await requireAdmin();

  const raw = readForm(fd);
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: toErrors(parsed.error), values: keep(raw) };
  }
  const d = parsed.data;

  const explicit = d.slug !== "";
  const base = d.slug || slugify(d.titleEn) || "project";

  for (let i = 1; i <= (explicit ? 1 : 6); i++) {
    const slug = i === 1 ? base : `${base}-${i}`.slice(0, 80);
    const { data, error } = await supabase
      .from("projects")
      .insert({ ...toRow(d), slug })
      .select("id")
      .single();

    if (!error && data) {
      await supabase.from("audit_events").insert({
        actor_id: user.id,
        action: "create_project",
        entity: "projects",
        entity_id: data.id,
        detail: { status: "DRAFT" },
      });
      revalidatePath("/admin", "layout");
      redirect(`/admin/projects/${data.id}`);
    }
    if (error?.code !== "23505") {
      return { error: "Could not save. Please try again.", values: keep(raw) };
    }
  }
  return { errors: { slug: SLUG_TAKEN }, values: keep(raw) };
}

export async function updateProject(
  _prev: ProjectFormState,
  fd: FormData,
): Promise<ProjectFormState> {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  if (!UUID_RE.test(id)) return { error: "Invalid project." };

  const raw = readForm(fd);
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: toErrors(parsed.error), values: keep(raw) };
  }
  const d = parsed.data;

  // An empty address field keeps the current one
  const patch = d.slug ? { ...toRow(d), slug: d.slug } : toRow(d);

  const { error } = await supabase.from("projects").update(patch).eq("id", id);
  if (error) {
    if (error.code === "23505") {
      return { errors: { slug: SLUG_TAKEN }, values: keep(raw) };
    }
    return { error: "Could not save. Please try again.", values: keep(raw) };
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "edit_project",
    entity: "projects",
    entity_id: id,
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { values: keep(raw), error: undefined, errors: { saved: "yes" } };
}

export async function setProjectStatus(fd: FormData) {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  const status = str(fd, "status");
  if (
    !UUID_RE.test(id) ||
    !(PROJECT_STATUSES as readonly string[]).includes(status)
  ) {
    return;
  }

  const patch: Record<string, unknown> = { status };
  if (status === "PUBLISHED") patch.published_at = new Date().toISOString();

  const { error } = await supabase.from("projects").update(patch).eq("id", id);
  if (!error) {
    await supabase.from("audit_events").insert({
      actor_id: user.id,
      action: "set_project_status",
      entity: "projects",
      entity_id: id,
      detail: { status },
    });
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  redirect(`/admin/projects/${id}`);
}