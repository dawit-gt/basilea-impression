import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDate } from "@/lib/admin-config";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = { title: "Activity" };

const PAGE_SIZE = 50;

const LABEL: Record<string, string> = {
  update_status: "Updated an inquiry or quotation",
  create_project: "Created a project",
  edit_project: "Edited a project",
  set_project_status: "Changed a project’s status",
  upload_image: "Uploaded a project photo",
  delete_image: "Deleted a project photo",
  remove_cover: "Removed a project cover",
  delete_project: "Deleted a project",
  create_showcase: "Added a Showcase item",
  edit_showcase: "Edited a Showcase item",
  replace_showcase_image: "Replaced a Showcase photo",
  set_showcase_status: "Changed a Showcase item’s status",
  delete_showcase: "Deleted a Showcase item",
  upload_site_image: "Uploaded a Home page photo",
  toggle_site_image: "Showed or hid a Home page photo",
  delete_site_image: "Deleted a Home page photo",
  upload_service_image: "Uploaded or replaced a service photo",
  delete_service_image: "Deleted a service photo",
  change_password: "Changed their password",
  sign_out_others: "Signed out other devices",
  add_admin: "Added an administrator",
  reset_admin_password: "Reset an administrator’s password",
  remove_admin: "Removed an administrator",
};

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const { data, count, error } = await supabase
    .from("audit_events")
    .select("id, created_at, actor_id, action, detail", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  const { data: admins } = await createAdminClient()
    .from("admin_users")
    .select("user_id, full_name");
  const names = new Map(
    (admins ?? []).map((a) => [a.user_id as string, (a.full_name as string) || "Administrator"]),
  );

  const rows = data ?? [];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="max-w-[900px]">
      <h1 className="mb-2 text-[2.4rem]">Activity</h1>
      <p className="mb-6 text-sm text-silver">
        Who changed what and when. Passwords and message contents are never
        recorded here.
      </p>

      {error ? (
        <p role="alert" className="border border-hair p-6 text-[#ff9b8a]">
          Could not load the activity log. Please refresh.
        </p>
      ) : rows.length === 0 ? (
        <p className="border border-hair p-6 text-soft">Nothing recorded yet.</p>
      ) : (
        <ul className="divide-y divide-[rgba(208,176,80,0.28)] border border-hair">
          {rows.map((r) => {
            const status =
              r.detail && typeof r.detail === "object" && "status" in r.detail
                ? String((r.detail as { status: unknown }).status)
                : null;
            return (
              <li key={r.id} className="p-4">
                <p>
                  <span className="text-gold">
                    {r.actor_id ? (names.get(r.actor_id) ?? "Removed administrator") : "Removed administrator"}
                  </span>{" "}
                  · {LABEL[r.action] ?? r.action}
                  {status ? ` (${status.toLowerCase().replace("_", " ")})` : ""}
                </p>
                <p className="text-sm text-silver">{formatDate(r.created_at)}</p>
              </li>
            );
          })}
        </ul>
      )}

      <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm text-soft">
        <span>{total} events · page {page} of {pages}</span>
        <span className="flex gap-5">
          {page > 1 && <Link href={`/admin/activity?page=${page - 1}`} className="text-gold">← Newer</Link>}
          {page < pages && <Link href={`/admin/activity?page=${page + 1}`} className="text-gold">Older →</Link>}
        </span>
      </nav>
    </div>
  );
}