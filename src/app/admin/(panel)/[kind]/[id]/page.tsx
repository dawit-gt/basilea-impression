import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import {
  KINDS,
  UUID_RE,
  STATUS_LABEL,
  formatDate,
  isKind,
} from "@/lib/admin-config";
import UpdateForm from "./UpdateForm";

export default async function DetailPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const { kind, id } = await params;
  if (!isKind(kind) || !UUID_RE.test(id)) notFound();

  const { supabase } = await requireAdmin();
  const cfg = KINDS[kind];

  const { data: row } = await supabase
    .from(cfg.table)
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!row) notFound();

  const show = (v: unknown) => {
    if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
    if (v === null || v === undefined || v === "") return "—";
    return String(v);
  };

  return (
    <div className="max-w-[820px]">
      <Link
        href={`/admin/${kind}`}
        className="text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
      >
        ← {cfg.title}
      </Link>

      <h1 className="mb-1 mt-5 text-[2.4rem]">{row.full_name}</h1>
      <p className="mb-8 text-sm text-silver">
        {cfg.singular} received {formatDate(row.created_at)} ·{" "}
        {STATUS_LABEL[row.status] ?? row.status}
      </p>

      <dl className="mb-10 divide-y divide-[rgba(208,176,80,0.28)] border border-hair">
        {cfg.fields.map(([label, key]) => (
          <div key={key} className="grid gap-1 p-4 sm:grid-cols-[200px_1fr]">
            <dt className="text-xs uppercase tracking-[0.18em] text-gold">
              {label}
            </dt>
            <dd className="whitespace-pre-wrap break-words text-soft">
              {key === "phone" ? (
                <a href={`tel:${row.phone}`} className="underline">
                  {row.phone}
                </a>
              ) : (
                show(row[key])
              )}
            </dd>
          </div>
        ))}
      </dl>

      <UpdateForm
        kind={kind}
        id={id}
        status={row.status}
        notes={row.internal_notes ?? ""}
        statuses={[...cfg.statuses]}
      />
    </div>
  );
}