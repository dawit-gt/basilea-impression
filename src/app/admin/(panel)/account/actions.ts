"use server";

import { requireAdmin } from "@/lib/admin-auth";
import { passwordProblem, verifyPassword } from "@/lib/password";

export type AccState = { ok?: boolean; error?: string };

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
}

export async function changePassword(
  _prev: AccState,
  fd: FormData,
): Promise<AccState> {
  const { supabase, user } = await requireAdmin();

  const current = str(fd, "current");
  const next = str(fd, "next");
  const confirm = str(fd, "confirm");

  if (!user.email) return { error: "Your account has no email address." };
  if (next !== confirm) return { error: "The new passwords do not match." };
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  if (next === current) {
    return { error: "Choose a password different from the current one." };
  }
  if (!(await verifyPassword(user.email, current))) {
    return { error: "Your current password is incorrect." };
  }

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) return { error: "Could not change the password. Please try again." };

  // Changing a password also signs out every other device
  await supabase.auth.signOut({ scope: "others" });

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "change_password",
    entity: "admin_users",
    entity_id: user.id,
  });
  return { ok: true };
}

export async function signOutOthers(
  _prev: AccState,
  _fd: FormData,
): Promise<AccState> {
  const { supabase, user } = await requireAdmin();

  const { error } = await supabase.auth.signOut({ scope: "others" });
  if (error) return { error: "Could not sign out other devices." };

  await supabase.from("audit_events").insert({
    actor_id: user.id,
    action: "sign_out_others",
    entity: "admin_users",
    entity_id: user.id,
  });
  return { ok: true };
}