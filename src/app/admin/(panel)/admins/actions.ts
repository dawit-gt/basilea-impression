
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { UUID_RE } from "@/lib/admin-config";
import { createAdminClient } from "@/lib/supabase/admin";
import { passwordProblem, verifyPassword } from "@/lib/password";

export type AdminState = { ok?: boolean; error?: string };

const MAX_ADMINS = 4;

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
}

export async function addAdmin(
  _prev: AdminState,
  fd: FormData,
): Promise<AdminState> {
  const { supabase, user } = await requireAdmin();

  const fullName = str(fd, "fullName").trim();
  const email = str(fd, "email").trim().toLowerCase();
  const password = str(fd, "password");
  const mine = str(fd, "myPassword");

  if (fullName.length < 2 || fullName.length > 80) {
    return { error: "Enter the person’s name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) {
    return { error: "Enter a valid email address." };
  }
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (!user.email || !(await verifyPassword(user.email, mine))) {
    return { error: "Your own password is incorrect." };
  }

  const admin = createAdminClient();
  const { count } = await admin
    .from("admin_users")
    .select("user_id", { count: "exact", head: true });
  if ((count ?? 0) >= MAX_ADMINS) {
    return { error: `You can have up to ${MAX_ADMINS} administrators. Remove one first.` };
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) {
    return {
      error: /registered|exists/i.test(error?.message ?? "")
        ? "That email already has an account."
        : "Could not create the account.",
    };
  }

  const { error: insertError } = await admin
    .from("admin_users")
    .insert({ user_id: data.user.id, full_name: fullName });
  if (insertError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "Could not create the account." };
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "add_admin",
    entity: "admin_users",
    entity_id: data.user.id,
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function resetAdminPassword(
  _prev: AdminState,
  fd: FormData,
): Promise<AdminState> {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  const password = str(fd, "password");
  const mine = str(fd, "myPassword");

  if (!UUID_RE.test(id)) return { error: "Invalid account." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (!user.email || !(await verifyPassword(user.email, mine))) {
    return { error: "Your own password is incorrect." };
  }

  const admin = createAdminClient();
  const { data: target } = await admin
    .from("admin_users")
    .select("user_id")
    .eq("user_id", id)
    .maybeSingle();
  if (!target) return { error: "Administrator not found." };

  const { error } = await admin.auth.admin.updateUserById(id, { password });
  if (error) return { error: "Could not reset the password." };

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "reset_admin_password",
    entity: "admin_users",
    entity_id: id,
  });
  return { ok: true };
}

export async function removeAdmin(
  _prev: AdminState,
  fd: FormData,
): Promise<AdminState> {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  const mine = str(fd, "myPassword");

  if (!UUID_RE.test(id)) return { error: "Invalid account." };
  if (str(fd, "confirm") !== "REMOVE") return { error: "Type REMOVE to confirm." };
  if (id === user.id) return { error: "You cannot remove your own account." };
  if (!user.email || !(await verifyPassword(user.email, mine))) {
    return { error: "Your own password is incorrect." };
  }

  const admin = createAdminClient();
  const { count } = await admin
    .from("admin_users")
    .select("user_id", { count: "exact", head: true });
  if ((count ?? 0) <= 1) return { error: "You cannot remove the last administrator." };

  // Deleting the login also removes the admin entry (cascade)
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { error: "Could not remove the administrator." };

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "remove_admin",
    entity: "admin_users",
    entity_id: id,
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function resetAdminMfa(
  _prev: AdminState,
  fd: FormData,
): Promise<AdminState> {
  const { supabase, user } = await requireAdmin();

  const id = str(fd, "id");
  const mine = str(fd, "myPassword");

  if (!UUID_RE.test(id)) return { error: "Invalid account." };
  if (id === user.id) {
    return { error: "Ask another administrator to reset yours." };
  }
  if (!user.email || !(await verifyPassword(user.email, mine))) {
    return { error: "Your own password is incorrect." };
  }

  const admin = createAdminClient();
  const { data: target } = await admin
    .from("admin_users")
    .select("user_id")
    .eq("user_id", id)
    .maybeSingle();
  if (!target) return { error: "Administrator not found." };

  const { data, error } = await admin.auth.admin.mfa.listFactors({ userId: id });
  if (error) return { error: "Could not reset two-factor sign-in." };

  for (const f of data?.factors ?? []) {
    const { error: delError } = await admin.auth.admin.mfa.deleteFactor({
      id: f.id,
      userId: id,
    });
    if (delError) return { error: "Could not reset two-factor sign-in." };
  }

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "reset_admin_mfa",
    entity: "admin_users",
    entity_id: id,
  });
  return { ok: true };
}
