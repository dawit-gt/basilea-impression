"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitQuotation, type FormState } from "@/lib/contact-actions";
import {
  PROJECT_TYPES,
  PROPERTY_TYPES,
  SERVICE_KEYS,
} from "@/lib/validation";
import {
  FormTraps,
  SelectInput,
  SuccessPanel,
  TextArea,
  TextInput,
} from "./Field";

function Inner({
  initialService,
  onReset,
}: {
  initialService: string;
  onReset: () => void;
}) {
  const t = useTranslations("Contact");
  const e = useTranslations("Contact.errors");
  const o = useTranslations("Contact.options");
  const s = useTranslations("Home.services");
  const locale = useLocale();
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitQuotation,
    { status: "idle" },
  );

  const err = (k: string) =>
    state.errors?.[k] ? e(state.errors[k]) : undefined;
  const val = (k: string) => (state.values?.[k] as string | undefined) ?? "";
  const selected: string[] = state.values
    ? ((state.values.services as string[]) ?? [])
    : initialService
      ? [initialService]
      : [];

  if (state.status === "success") {
    return (
      <SuccessPanel
        title={t("success.quoteTitle")}
        body={t("success.body")}
        again={t("success.again")}
        onReset={onReset}
      />
    );
  }

  return (
    <form action={action} noValidate className="relative space-y-5">
      <FormTraps locale={locale} />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput
          id="quo-fullName"
          name="fullName"
          label={t("fields.fullName")}
          autoComplete="name"
          defaultValue={val("fullName")}
          error={err("fullName")}
        />
        <TextInput
          id="quo-phone"
          name="phone"
          label={t("fields.phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          hint={t("hints.phone")}
          defaultValue={val("phone")}
          error={err("phone")}
        />
      </div>

      <TextInput
        id="quo-email"
        name="email"
        label={t("fields.email")}
        optionalText={t("optional")}
        type="email"
        inputMode="email"
        autoComplete="email"
        defaultValue={val("email")}
        error={err("email")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectInput
          id="quo-projectCategory"
          name="projectCategory"
          label={t("fields.projectCategory")}
          placeholder={t("choose")}
          options={PROJECT_TYPES.map((v) => ({
            value: v,
            label: o(`projectType.${v}`),
          }))}
          defaultValue={val("projectCategory")}
          error={err("projectCategory")}
        />
        <SelectInput
          id="quo-propertyType"
          name="propertyType"
          label={t("fields.propertyType")}
          placeholder={t("choose")}
          options={PROPERTY_TYPES.map((v) => ({
            value: v,
            label: o(`propertyType.${v}`),
          }))}
          defaultValue={val("propertyType")}
          error={err("propertyType")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput
          id="quo-location"
          name="location"
          label={t("fields.location")}
          defaultValue={val("location")}
          error={err("location")}
        />
        <TextInput
          id="quo-approximateSize"
          name="approximateSize"
          label={t("fields.approximateSize")}
          optionalText={t("optional")}
          hint={t("hints.approximateSize")}
          defaultValue={val("approximateSize")}
          error={err("approximateSize")}
        />
      </div>

      <fieldset
        aria-describedby={err("services") ? "quo-services-error" : undefined}
      >
        <legend className="mb-2 text-sm text-soft">
          {t("fields.services")}
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {SERVICE_KEYS.map((k) => (
            <label
              key={k}
              className="flex min-h-12 items-center gap-3 border border-hair px-4 text-sm text-soft"
            >
              <input
                type="checkbox"
                name="services"
                value={k}
                defaultChecked={selected.includes(k)}
                className="h-4 w-4 accent-[#d0b050]"
              />
              {s(`${k}.title`)}
            </label>
          ))}
        </div>
        {err("services") && (
          <p
            id="quo-services-error"
            role="alert"
            className="mt-1.5 text-sm text-[#ff9b8a]"
          >
            {err("services")}
          </p>
        )}
      </fieldset>

      <TextInput
        id="quo-budgetRange"
        name="budgetRange"
        label={t("fields.budgetRange")}
        optionalText={t("optional")}
        hint={t("hints.budgetRange")}
        defaultValue={val("budgetRange")}
        error={err("budgetRange")}
      />

      <TextArea
        id="quo-description"
        name="description"
        label={t("fields.description")}
        defaultValue={val("description")}
        error={err("description")}
      />

      <p className="text-xs text-silver">{t("privacy")}</p>

      {state.status === "error" && (
        <p role="alert" className="text-sm text-[#ff9b8a]">
          {e(state.formError ?? "form")}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873] disabled:opacity-60"
      >
        {pending ? t("submit.sending") : t("submit.quote")}
      </button>
    </form>
  );
}

export default function QuotationForm({
  initialService,
}: {
  initialService: string;
}) {
  const [resetKey, setResetKey] = useState(0);
  return (
    <Inner
      key={resetKey}
      initialService={initialService}
      onReset={() => setResetKey(resetKey + 1)}
    />
  );
}