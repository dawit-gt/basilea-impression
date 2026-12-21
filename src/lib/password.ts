import "server-only";
import { createClient } from "@supabase/supabase-js";

export const MIN_PASSWORD = 12;

export function passwordProblem(pw: string): string | null {
  if (pw !== pw.trim()) {
    return "Remove the spaces at the start or end of the password.";
  }
  if (pw.length < MIN_PASSWORD) {
    return `Use at least ${MIN_PASSWORD} characters.`;
  }
  if (pw.length > 72) return "Use at most 72 characters.";
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) {
    return "Include letters and at least one number.";
  }
  return null;
}

/** Checks a password without touching the current browser session. */
export async function verifyPassword(email: string, password: string) {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) return false;
  await db.auth.signOut({ scope: "local" });
  return true;
}