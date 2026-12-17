import { redirect } from "next/navigation";
import { getSignedInAdmin } from "@/lib/admin-auth";
import { leave } from "../actions";
import MfaSetup from "./MfaSetup";

export const metadata = { title: "Set up two-factor sign-in" };

export default async function MfaSetupPage() {
  const { supabase } = await getSignedInAdmin();
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") redirect("/admin");
  if (aal?.nextLevel === "aal2") redirect("/admin/mfa/verify");

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-[460px] border border-hair bg-graphite p-8">
        <b className="block font-serif text-3xl font-semibold tracking-[0.06em] text-gold">BASILEA</b>
        <p className="mb-6 mt-1 text-[10px] tracking-[0.5em] text-silver">ADMIN</p>
        <h1 className="mb-3 text-[1.8rem]">Set up two-factor sign-in</h1>
        <p className="mb-6 text-sm text-soft">
          Administrator accounts need a second step when signing in. It takes
          about two minutes and you only do it once.
        </p>
        <MfaSetup />
        <form action={leave} className="mt-6">
          <button type="submit" className="text-xs font-semibold uppercase tracking-[0.18em] text-silver hover:text-gold">
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}