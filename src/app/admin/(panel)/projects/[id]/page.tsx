import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { UUID_RE } from "@/lib/admin-config";
import { PROJECT_STATUS_LABEL } from "@/lib/projects";
import ProjectForm from "../ProjectForm";
import { setProjectStatus, updateProject } from "../actions";

function StatusButton({
  id,
  status,
  label,
  primary,
}: {
  id: string;
  status: string;
  label: string;
  primary?: boolean;
}) {
  return (
    <form action={setProjectStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        className={`min-h-12 px-6 text-xs font-semibold uppercase tracking-[0.18em] ${
          primary
            ? "bg-gold text-ink hover:bg-[#e2c873]"
            : "border border-hair text-soft hover:border-gold hover:text-gold"
        }`}
      >
        {label}
      </button>
    </form>
  );
}

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { supabase } = await requireAdmin();
  const { data: p } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();

  const initial: Record<string, string> = {
    titleEn: p.title_en ?? "",
    titleAm: p.title_am ?? "",
    summaryEn: p.summary_en ?? "",
    summaryAm: p.summary_am ?? "",
    descriptionEn: p.description_en ?? "",
    descriptionAm: p.description_am ?? "",
    category: p.category ?? "",
    location: p.location ?? "",
    year: p.year ? String(p.year) : "",
    slug: p.slug ?? "",
    featured: p.featured ? "on" : "",
  };

  return (
    <div className="max-w-[1000px]">
      <Link
        href="/admin/projects"
        className="text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
      >
        ← Projects
      </Link>

      <div className="mb-8 mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[2.4rem]">{p.title_en}</h1>
          <p className="text-sm text-silver">
            Status: {PROJECT_STATUS_LABEL[p.status]} · address: /projects/{p.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {p.status === "DRAFT" && (
            <>
              <StatusButton id={id} status="PUBLISHED" label="Publish" primary />
              <StatusButton id={id} status="ARCHIVED" label="Archive" />
            </>
          )}
          {p.status === "PUBLISHED" && (
            <>
              <StatusButton id={id} status="DRAFT" label="Unpublish" />
              <StatusButton id={id} status="ARCHIVED" label="Archive" />
            </>
          )}
          {p.status === "ARCHIVED" && (
            <StatusButton id={id} status="DRAFT" label="Restore as draft" primary />
          )}
        </div>
      </div>

      <ProjectForm
        action={updateProject}
        id={id}
        initial={initial}
        submitLabel="Save changes"
      />
    </div>
  );
}