"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitInquiry, type FormState } from "@/lib/contact-actions";
import { CONTACT_METHODS, PROJECT_TYPES } from "@/lib/validation";
import {
  FormTraps,
  SelectInput,
  SuccessPanel,
  TextArea,
  TextInput,
} from "./Field";

function Inner({ onReset }: { onReset: () => void }) {
  const t = useTranslations("Contact");
  const e = useTranslations("Contact.errors");
  const o = useTranslations("Contact.options");
  const locale = useLocale();
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitInquiry,
    { status: "idle" },
  );

  const err = (k: string) =>
    state.errors?.[k] ? e(state.errors[k]) : undefined;
  const val = (k: string) => (state.values?.[k] as string | undefined) ?? "";

  if (state.status === "success") {
    return (
      <SuccessPanel
        title={t("success.inquiryTitle")}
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
          id="inq-fullName"
          name="fullName"
          label={t("fields.fullName")}
          autoComplete="name"
          defaultValue={val("fullName")}
          error={err("fullName")}
        />
        <TextInput
          id="inq-phone"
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
        id="inq-email"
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
          id="inq-projectType"
          name="projectType"
          label={t("fields.projectType")}
          placeholder={t("choose")}
          options={PROJECT_TYPES.map((v) => ({
            value: v,
            label: o(`projectType.${v}`),
          }))}
          defaultValue={val("projectType")}
          error={err("projectType")}
        />
        <TextInput
          id="inq-projectLocation"
          name="projectLocation"
          label={t("fields.projectLocation")}
          optionalText={t("optional")}
          defaultValue={val("projectLocation")}
          error={err("projectLocation")}
        />
      </div>

      <TextArea
        id="inq-message"
        name="message"
        label={t("fields.message")}
        defaultValue={val("message")}
        error={err("message")}
      />

      <SelectInput
        id="inq-preferredContact"
        name="preferredContact"
        label={t("fields.preferredContact")}
        placeholder={t("choose")}
        options={CONTACT_METHODS.map((v) => ({
          value: v,
          label: o(`contactMethod.${v}`),
        }))}
        defaultValue={val("preferredContact")}
        error={err("preferredContact")}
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
        {pending ? t("submit.sending") : t("submit.inquiry")}
      </button>
    </form>
  );
}

export default function InquiryForm() {
  const [resetKey, setResetKey] = useState(0);
  return <Inner key={resetKey} onReset={() => setResetKey(resetKey + 1)} />;
}