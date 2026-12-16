import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: admin } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (admin) redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-[420px] border border-hair bg-graphite p-8">
        <b className="block font-serif text-3xl font-semibold tracking-[0.06em] text-gold">
          BASILEA
        </b>
        <p className="mb-8 mt-1 text-[10px] tracking-[0.5em] text-silver">
          ADMIN
        </p>
        <LoginForm />
      </div>
    </main>
  );
}