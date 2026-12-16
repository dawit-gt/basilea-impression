import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDate } from "@/lib/admin-config";
import {
  CATEGORY_LABEL,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABEL,
} from "@/lib/projects";

export const metadata = { title: "Projects" };

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const status = (PROJECT_STATUSES as readonly string[]).includes(sp.status ?? "")
    ? sp.status
    : undefined;

  let query = supabase
    .from("projects")
    .select("id, title_en, category, status, featured, updated_at")
    .order("updated_at", { ascending: false });
  if (status) query = query.eq("status", status);
  else query = query.neq("status", "ARCHIVED");

  const { data, error } = await query;
  const rows = data ?? [];

  const tab = (active: boolean) =>
    `min-h-11 px-4 text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center ${
      active ? "bg-gold text-ink" : "border border-hair text-soft hover:text-gold"
    }`;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[2.4rem]">Projects</h1>
        <Link
          href="/admin/projects/new"
          className="inline-flex min-h-12 items-center bg-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873]"
        >
          New project
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/projects" className={tab(!status)}>Active</Link>
        {PROJECT_STATUSES.map((s) => (
          <Link key={s} href={`/admin/projects?status=${s}`} className={tab(status === s)}>
            {PROJECT_STATUS_LABEL[s]}
          </Link>
        ))}
      </div>

      {error ? (
        <p role="alert" className="border border-hair p-6 text-[#ff9b8a]">
          Could not load projects. Please refresh.
        </p>
      ) : rows.length === 0 ? (
        <p className="border border-hair p-6 text-soft">No projects here yet.</p>
      ) : (
        <ul className="divide-y divide-[rgba(208,176,80,0.28)] border border-hair">
          {rows.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/projects/${p.id}`}
                className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-graphite"
              >
                <span>
                  <span className="block">{p.title_en}</span>
                  <span className="text-sm text-silver">
                    {CATEGORY_LABEL[p.category] ?? p.category} · updated{" "}
                    {formatDate(p.updated_at)}
                    {p.featured ? " · featured" : ""}
                  </span>
                </span>
                <span
                  className={`px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${
                    p.status === "PUBLISHED" ? "bg-gold text-ink" : "border border-hair text-soft"
                  }`}
                >
                  {PROJECT_STATUS_LABEL[p.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}