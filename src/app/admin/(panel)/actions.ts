"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { KINDS, UUID_RE, isKind } from "@/lib/admin-config";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export type UpdateState = { ok?: boolean; error?: string };

export async function updateRequest(
  _prev: UpdateState,
  fd: FormData,
): Promise<UpdateState> {
  // Authorization is checked here, on the server, every time
  const { supabase, user } = await requireAdmin();

  const kind = String(fd.get("kind") ?? "");
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  const notes = String(fd.get("notes") ?? "").trim();

  if (!isKind(kind) || !UUID_RE.test(id)) return { error: "Invalid request." };
  const cfg = KINDS[kind];
  if (!(cfg.statuses as readonly string[]).includes(status)) {
    return { error: "Invalid status." };
  }
  if (notes.length > 4000) return { error: "Notes are too long." };

  const { error } = await supabase
    .from(cfg.table)
    .update({ status, internal_notes: notes || null })
    .eq("id", id);

  if (error) return { error: "Could not save. Please try again." };

  // Audit log: who, what, when. Note text is never logged.
  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "update_status",
    entity: cfg.table,
    entity_id: id,
    detail: { status },
  });

  revalidatePath("/admin", "layout");
  return { ok: true };
}