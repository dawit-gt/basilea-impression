
import { requireAdmin } from "@/lib/admin-auth";
import { formatDate } from "@/lib/admin-config";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  AddAdminForm,
  RemoveAdminForm,
  ResetMfaForm,
  ResetPasswordForm,
} from "./AdminForms";

export const metadata = { title: "Administrators" };

export default async function AdminsPage() {
  const { user } = await requireAdmin();
  const admin = createAdminClient();

  const { data: rows } = await admin
    .from("admin_users")
    .select("user_id, full_name, created_at")
    .order("created_at", { ascending: true });

  const admins = await Promise.all(
    (rows ?? []).map(async (r) => {
      const { data } = await admin.auth.admin.getUserById(r.user_id);
      return {
        id: r.user_id as string,
        name: r.full_name as string | null,
        email: data.user?.email ?? "—",
        lastSignIn: data.user?.last_sign_in_at ?? null,
      };
    }),
  );

  const summary =
    "min-h-11 cursor-pointer py-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold";

  return (
    <div className="max-w-[900px] space-y-10">
      <div>
        <h1 className="text-[2.4rem]">Administrators</h1>
        <p className="mt-2 text-sm text-soft">
          {admins.length} of 4 accounts. Only company owners and administrators
          should have one.
        </p>
      </div>

      <ul className="space-y-4">
        {admins.map((a) => {
          const isMe = a.id === user.id;
          return (
            <li key={a.id} className="border border-hair p-5">
              <p className="text-lg">
                {a.name ?? a.email}
                {isMe && <span className="ml-3 text-xs uppercase tracking-[0.18em] text-gold">You</span>}
              </p>
              <p className="text-sm text-silver">
                {a.email} · last sign-in {a.lastSignIn ? formatDate(a.lastSignIn) : "never"}
              </p>

              {!isMe && (
                <div className="mt-3 space-y-2">
                  <details>
                    <summary className={summary}>Reset password</summary>
                    <ResetPasswordForm id={a.id} />
                  </details>

                  <details>
                    <summary className={summary}>Reset two-factor</summary>
                    <ResetMfaForm id={a.id} />
                  </details>

                  <details>
                    <summary className={summary}>Remove</summary>
                    <RemoveAdminForm id={a.id} />
                  </details>
                </div>
              )}
              {isMe && (
                <p className="mt-2 text-xs text-silver">
                  Change your own password on the Account page.
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {admins.length < 4 ? (
        <AddAdminForm />
      ) : (
        <p className="border border-hair p-5 text-soft">
          You have reached the limit of 4 administrators. Remove one to add
          another.
        </p>
      )}
    </div>
  );
}
