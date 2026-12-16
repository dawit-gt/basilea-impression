"use client";

import { useEffect, useRef, type ReactNode } from "react";

const control = (error?: string) =>
  `w-full min-h-12 border bg-ink px-4 py-3 text-paper transition-colors focus:border-gold ${
    error ? "border-[#ff9b8a]" : "border-hair"
  }`;

function describedBy(id: string, hint?: string, error?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

type Common = {
  id: string;
  name: string;
  label: string;
  optionalText?: string;
  hint?: string;
  error?: string;
  defaultValue?: string;
};

export function Field({
  id,
  label,
  optionalText,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optionalText?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-soft">
        {label}
        {optionalText && (
          <span className="ml-2 text-xs text-silver">({optionalText})</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-silver">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-[#ff9b8a]">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({
  type = "text",
  inputMode,
  autoComplete,
  maxLength,
  ...p
}: Common & {
  type?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
  autoComplete?: string;
  maxLength?: number;
}) {
  return (
    <Field {...p}>
      <input
        id={p.id}
        name={p.name}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        defaultValue={p.defaultValue}
        aria-invalid={p.error ? true : undefined}
        aria-describedby={describedBy(p.id, p.hint, p.error)}
        className={control(p.error)}
      />
    </Field>
  );
}

export function SelectInput({
  options,
  placeholder,
  ...p
}: Common & {
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <Field {...p}>
      <select
        id={p.id}
        name={p.name}
        defaultValue={p.defaultValue ?? ""}
        aria-invalid={p.error ? true : undefined}
        aria-describedby={describedBy(p.id, p.hint, p.error)}
        className={control(p.error)}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function TextArea({ rows = 5, ...p }: Common & { rows?: number }) {
  return (
    <Field {...p}>
      <textarea
        id={p.id}
        name={p.name}
        rows={rows}
        maxLength={4000}
        defaultValue={p.defaultValue}
        aria-invalid={p.error ? true : undefined}
        aria-describedby={describedBy(p.id, p.hint, p.error)}
        className={control(p.error)}
      />
    </Field>
  );
}

/** Hidden spam traps + locale. Humans never see or fill these. */
export function FormTraps({ locale }: { locale: string }) {
  const startedRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={startedRef} type="hidden" name="startedAt" />
      <input type="hidden" name="locale" value={locale} />
    </>
  );
}

export function SuccessPanel({
  title,
  body,
  again,
  onReset,
}: {
  title: string;
  body: string;
  again: string;
  onReset: () => void;
}) {
  return (
    <div role="status" className="border border-gold p-7 lg:p-9">
      <h3 className="text-[1.8rem]">{title}</h3>
      <p className="mb-6 mt-3 text-soft">{body}</p>
      <button
        type="button"
        onClick={onReset}
        className="min-h-12 border border-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-ink"
      >
        {again}
      </button>
    </div>
  );
}