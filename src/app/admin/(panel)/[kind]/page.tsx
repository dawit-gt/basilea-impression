import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { KINDS, STATUS_LABEL, formatDate, isKind } from "@/lib/admin-config";

const PAGE_SIZE = 20;
const field =
  "min-h-11 border border-hair bg-ink px-3 text-paper focus:border-gold";

export default async function ListPage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const { kind } = await params;
  if (!isKind(kind)) notFound();

  const { supabase } = await requireAdmin();
  const cfg = KINDS[kind];
  const sp = await searchParams;

  const status = (cfg.statuses as readonly string[]).includes(sp.status ?? "")
    ? sp.status
    : undefined;
  const q = (sp.q ?? "").replace(/[%,()*\\]/g, " ").trim().slice(0, 60);
  const page = Math.max(1, Number(sp.page) || 1);
  const from = (page - 1) * PAGE_SIZE;

  let query = supabase
    .from(cfg.table)
    .select("id, created_at, full_name, phone, status", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  if (q) query = query.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%`);

  const { data, count, error } = await query;
  const rows = data ?? [];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const link = (p: number) => {
    const s = new URLSearchParams();
    if (status) s.set("status", status);
    if (q) s.set("q", q);
    s.set("page", String(p));
    return `/admin/${kind}?${s.toString()}`;
  };

  return (
    <div>
      <h1 className="mb-6 text-[2.4rem]">{cfg.title}</h1>

      <form method="get" className="mb-6 flex flex-wrap gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name or phone"
          aria-label="Search name or phone"
          className={`${field} min-w-[220px] flex-1`}
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          aria-label="Filter by status"
          className={field}
        >
          <option value="">All statuses</option>
          {cfg.statuses.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="min-h-11 bg-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873]"
        >
          Filter
        </button>
      </form>

      {error ? (
        <p role="alert" className="border border-hair p-6 text-[#ff9b8a]">
          Could not load the list. Please refresh.
        </p>
      ) : rows.length === 0 ? (
        <p className="border border-hair p-6 text-soft">No results.</p>
      ) : (
        <ul className="divide-y divide-[rgba(208,176,80,0.28)] border border-hair">
          {rows.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/${kind}/${r.id}`}
                className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-graphite"
              >
                <span>
                  <span className="block">{r.full_name}</span>
                  <span className="text-sm text-silver">
                    {r.phone} · {formatDate(r.created_at)}
                  </span>
                </span>
                <span
                  className={`px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${
                    r.status === cfg.newStatus
                      ? "bg-gold text-ink"
                      : "border border-hair text-soft"
                  }`}
                >
                  {STATUS_LABEL[r.status] ?? r.status}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <nav
        aria-label="Pagination"
        className="mt-6 flex items-center justify-between text-sm text-soft"
      >
        <span>
          {total} total · page {page} of {pages}
        </span>
        <span className="flex gap-5">
          {page > 1 && (
            <Link href={link(page - 1)} className="text-gold">
              ← Previous
            </Link>
          )}
          {page < pages && (
            <Link href={link(page + 1)} className="text-gold">
              Next →
            </Link>
          )}
        </span>
      </nav>
    </div>
  );
}