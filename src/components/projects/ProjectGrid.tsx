"use client";

import { useState } from "react";
import ProjectCard, { type CardProject } from "./ProjectCard";

export default function ProjectGrid({
  projects,
  labels,
}: {
  projects: CardProject[];
  labels: { all: string; empty: string; view: string; filter: string };
}) {
  const [cat, setCat] = useState("all");

  const categories = Array.from(
    new Map(projects.map((p) => [p.category, p.categoryLabel])).entries(),
  );
  const shown =
    cat === "all" ? projects : projects.filter((p) => p.category === cat);

  const chip = (active: boolean) =>
    `min-h-11 px-5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
      active
        ? "bg-gold text-ink"
        : "border border-hair text-soft hover:border-gold hover:text-gold"
    }`;

  if (projects.length === 0) {
    return <p className="border border-hair p-8 text-soft">{labels.empty}</p>;
  }

  return (
    <div>
      {categories.length > 1 && (
        <div role="group" aria-label={labels.filter} className="mb-10 flex flex-wrap gap-2">
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={chip(cat === "all")}>
            {labels.all}
          </button>
          {categories.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={cat === value} onClick={() => setCat(value)} className={chip(cat === value)}>
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <ProjectCard key={p.id} project={p} viewLabel={labels.view} />
        ))}
      </div>
    </div>
  );
}
