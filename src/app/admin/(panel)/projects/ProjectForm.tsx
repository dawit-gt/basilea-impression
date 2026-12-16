"use client";

import { useActionState } from "react";
import { CATEGORIES, CATEGORY_LABEL } from "@/lib/projects";
import type { ProjectFormState } from "./actions";

const box = (error?: string) =>
  `w-full min-h-12 border bg-ink px-4 py-3 text-paper focus:border-gold ${
    error ? "border-[#ff9b8a]" : "border-hair"
  }`;

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-soft">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-silver">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-[#ff9b8a]">
          {error}
        </p>
      )}
    </div>
  );
}

type Action = (
  prev: ProjectFormState,
  fd: FormData,
) => Promise<ProjectFormState>;

export default function ProjectForm({
  action,
  id,
  initial,
  submitLabel,
}: {
  action: Action;
  id?: string;
  initial: Record<string, string>;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState<
    ProjectFormState,
    FormData
  >(action, {});

  const v = (k: string) => state.values?.[k] ?? initial[k] ?? "";
  const e = (k: string) => state.errors?.[k];
  const saved = state.errors?.saved === "yes";
  const featured = state.values ? state.values.featured === "on" : initial.featured === "on";

  return (
    <form action={formAction} className="space-y-6">
      {id && <input type="hidden" name="id" value={id} />}

      <div className="grid gap-5 md:grid-cols-2">
        <Field id="titleEn" label="Title (English) *" error={e("titleEn")}>
          <input id="titleEn" name="titleEn" defaultValue={v("titleEn")} className={box(e("titleEn"))} />
        </Field>
        <Field id="titleAm" label="Title (Amharic)" error={e("titleAm")}>
          <input id="titleAm" name="titleAm" lang="am" defaultValue={v("titleAm")} className={box(e("titleAm"))} />
        </Field>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field id="summaryEn" label="Short summary (English)" hint="One or two sentences for the project card." error={e("summaryEn")}>
          <textarea id="summaryEn" name="summaryEn" rows={3} defaultValue={v("summaryEn")} className={box(e("summaryEn"))} />
        </Field>
        <Field id="summaryAm" label="Short summary (Amharic)" error={e("summaryAm")}>
          <textarea id="summaryAm" name="summaryAm" lang="am" rows={3} defaultValue={v("summaryAm")} className={box(e("summaryAm"))} />
        </Field>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field id="descriptionEn" label="Description (English)" hint="Only true details the company has approved." error={e("descriptionEn")}>
          <textarea id="descriptionEn" name="descriptionEn" rows={8} defaultValue={v("descriptionEn")} className={box(e("descriptionEn"))} />
        </Field>
        <Field id="descriptionAm" label="Description (Amharic)" error={e("descriptionAm")}>
          <textarea id="descriptionAm" name="descriptionAm" lang="am" rows={8} defaultValue={v("descriptionAm")} className={box(e("descriptionAm"))} />
        </Field>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Field id="category" label="Category *" error={e("category")}>
          <select id="category" name="category" defaultValue={v("category")} className={box(e("category"))}>
            <option value="">Choose…</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="location" label="Location" hint="Only if the client allows it to be public." error={e("location")}>
          <input id="location" name="location" defaultValue={v("location")} className={box(e("location"))} />
        </Field>
        <Field id="year" label="Year" error={e("year")}>
          <input id="year" name="year" inputMode="numeric" defaultValue={v("year")} className={box(e("year"))} />
        </Field>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field
          id="slug"
          label="Web address"
          hint={id ? "Changing this breaks links to a published project." : "Leave empty to create it from the English title."}
          error={e("slug")}
        >
          <input id="slug" name="slug" defaultValue={v("slug")} placeholder="my-project-name" className={box(e("slug"))} />
        </Field>
        <label className="flex min-h-12 items-center gap-3 self-end border border-hair px-4 text-soft">
          <input type="checkbox" name="featured" defaultChecked={featured} className="h-4 w-4 accent-[#d0b050]" />
          Show on the Home page (featured)
        </label>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-[#ff9b8a]">
          {state.error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm text-gold">
          Saved.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}