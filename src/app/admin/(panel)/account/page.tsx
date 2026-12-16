import { requireAdmin } from "@/lib/admin-auth";
import { ChangePasswordForm, SignOutOthersForm } from "./AccountForms";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const { user, admin } = await requireAdmin();

  return (
    <div className="max-w-[700px] space-y-8">
      <div>
        <h1 className="text-[2.4rem]">My account</h1>
        <p className="mt-2 text-soft">
          {admin.full_name ? `${admin.full_name} · ` : ""}
          {user.email}
        </p>
      </div>
      <ChangePasswordForm />
      <SignOutOthersForm />
    </div>
  );
}