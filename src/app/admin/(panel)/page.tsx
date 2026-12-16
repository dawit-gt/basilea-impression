import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { KINDS, STATUS_LABEL, formatDate, type KindKey } from "@/lib/admin-config";

export const metadata = { title: "Overview" };

const KEYS: KindKey[] = ["inquiries", "quotations"];

export default async function OverviewPage() {
  const { supabase } = await requireAdmin();

  const blocks = await Promise.all(
    KEYS.map(async (key) => {
      const cfg = KINDS[key];
      const [{ count }, { data: latest }] = await Promise.all([
        supabase
          .from(cfg.table)
          .select("id", { count: "exact", head: true })
          .eq("status", cfg.newStatus),
        supabase
          .from(cfg.table)
          .select("id, created_at, full_name, phone, status")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);
      return { key, cfg, count: count ?? 0, latest: latest ?? [] };
    }),
  );

  return (
    <div className="space-y-12">
      <h1 className="text-[2.4rem]">Overview</h1>

      {blocks.map(({ key, cfg, count, latest }) => (
        <section key={key}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[1.8rem]">{cfg.title}</h2>
              <p className="text-sm text-soft">
                <span className="font-semibold text-gold">{count}</span>{" "}
                {STATUS_LABEL[cfg.newStatus].toLowerCase()}
              </p>
            </div>
            <Link
              href={`/admin/${key}`}
              className="text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
            >
              View all →
            </Link>
          </div>

          {latest.length === 0 ? (
            <p className="border border-hair p-6 text-soft">Nothing yet.</p>
          ) : (
            <ul className="divide-y divide-[rgba(208,176,80,0.28)] border border-hair">
              {latest.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/${key}/${r.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-graphite"
                  >
                    <span>
                      <span className="block">{r.full_name}</span>
                      <span className="text-sm text-silver">
                        {r.phone} · {formatDate(r.created_at)}
                      </span>
                    </span>
                    <StatusBadge status={r.status} fresh={r.status === cfg.newStatus} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function StatusBadge({ status, fresh }: { status: string; fresh: boolean }) {
  return (
    <span
      className={`px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${
        fresh ? "bg-gold text-ink" : "border border-hair text-soft"
      }`}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}