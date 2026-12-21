"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string };

const GENERIC = "Incorrect email or password.";

export async function signIn(
  _prev: LoginState,
  fd: FormData,
): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    // The reason goes to the server log only (never the password or email)
    console.error(
      "admin sign-in failed:",
      error?.code ?? error?.message ?? "no user returned",
    );
    if (error?.status === 429 || error?.code === "over_request_rate_limit") {
      return { error: "Too many attempts. Please wait a few minutes and try again." };
    }
    if (error?.code === "email_not_confirmed") {
      return { error: "This account is not confirmed yet. Ask an administrator." };
    }
    return { error: GENERIC };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    console.error(
      "admin sign-in refused:",
      adminError?.message ?? "user is not in admin_users",
    );
    await supabase.auth.signOut();
    return { error: GENERIC };
  }

  redirect("/admin");
}