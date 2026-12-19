import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { ProjectSummary } from "@/lib/public-projects";

export type CardProject = ProjectSummary & { categoryLabel: string };

export default function ProjectCard({
  project,
  viewLabel,
}: {
  project: CardProject;
  viewLabel: string;
}) {
  const meta = [project.location, project.year].filter(Boolean).join(" · ");

  return (
    <article data-reveal className="group">
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`${viewLabel}: ${project.title}`}
        className="block"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
          {project.cover ? (
            <Image
              src={project.cover}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.07]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full items-center justify-center font-serif text-5xl text-deep"
            >
              B
            </div>
          )}

          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 translate-y-full bg-ink/90 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0"
          >
            {viewLabel} →
          </span>
        </div>

        <p className="mb-1 mt-4 text-xs font-medium uppercase tracking-[0.22em] text-gold">
          {project.categoryLabel}
        </p>
        <h3 className="text-[1.7rem] leading-tight">{project.title}</h3>
        {meta && <p className="mt-1 text-sm text-silver">{meta}</p>}
        {project.summary && (
          <p className="mt-3 line-clamp-3 text-sm text-soft">{project.summary}</p>
        )}

        {/* Touch screens have no hover, so the link cue is always visible there */}
        <span
          aria-hidden="true"
          className="mt-3 hidden min-h-8 items-center border-b border-gold/60 text-xs font-semibold uppercase tracking-[0.2em] text-gold [@media(hover:none)]:inline-flex"
        >
          {viewLabel} →
        </span>
      </Link>
    </article>
  );
}