import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Signed in and listed as an admin, but the second factor is not checked. */
export async function getSignedInAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id, full_name")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!admin) redirect("/admin/login");

  return { supabase, user, admin };
}

/** Everything in the dashboard goes through this one. */
export async function requireAdmin() {
  const ctx = await getSignedInAdmin();

  const { data: aal } =
    await ctx.supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") return ctx;

  redirect(aal?.nextLevel === "aal2" ? "/admin/mfa/verify" : "/admin/mfa/setup");
}