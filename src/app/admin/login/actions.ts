"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string };

const GENERIC = "Incorrect email or password.";

export async function signIn(
  _prev: LoginState,
  fd: FormData,
): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    console.error("admin sign-in failed:", error?.message ?? "no user returned");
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