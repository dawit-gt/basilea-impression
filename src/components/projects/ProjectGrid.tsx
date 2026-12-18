"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import ProjectCard, { type CardProject } from "./ProjectCard";

type Category = { value: string; label: string };

export default function ProjectGrid({
  projects,
  categories,
}: {
  projects: CardProject[];
  categories: Category[];
}) {
  const t = useTranslations("Projects");
  const [cat, setCat] = useState("all");

  // Open a filtered link such as /projects?category=residential
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("category");
    if (wanted && categories.some((c) => c.value === wanted)) setCat(wanted);
  }, [categories]);

  const choose = (value: string) => {
    setCat(value);
    const url = new URL(window.location.href);
    if (value === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", value);
    window.history.replaceState(null, "", url);
  };

  const counts = new Map<string, number>();
  for (const p of projects) {
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }

  const shown =
    cat === "all" ? projects : projects.filter((p) => p.category === cat);

  const chip = (active: boolean) =>
    `min-h-11 px-5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
      active
        ? "bg-gold text-ink"
        : "border border-hair text-soft hover:border-gold hover:text-gold"
    }`;

  if (projects.length === 0) {
    return <p className="border border-hair p-8 text-soft">{t("empty")}</p>;
  }

  return (
    <div>
      <div
        role="group"
        aria-label={t("filter")}
        className="mb-10 flex flex-wrap gap-2"
      >
        <button
          type="button"
          aria-pressed={cat === "all"}
          onClick={() => choose("all")}
          className={chip(cat === "all")}
        >
          {t("all")} ({projects.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.value}
            type="button"
            aria-pressed={cat === c.value}
            onClick={() => choose(c.value)}
            className={chip(cat === c.value)}
          >
            {c.label} ({counts.get(c.value) ?? 0})
          </button>
        ))}
      </div>

      {/* Tells screen-reader users what the filter did */}
      <p aria-live="polite" className="sr-only">
        {t("showing", { count: shown.length })}
      </p>

      {shown.length === 0 ? (
        <p className="border border-hair p-8 text-soft">
          {t("emptyCategory")}
        </p>
      ) : (
        <div className="stagger-3 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <ProjectCard key={p.id} project={p} viewLabel={t("view")} />
          ))}
        </div>
      )}
    </div>
  );
}