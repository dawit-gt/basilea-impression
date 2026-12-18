"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import InquiryForm from "./InquiryForm";
import QuotationForm from "./QuotationForm";

export default function ContactForms({
  initialService,
}: {
  initialService: string;
}) {
  const t = useTranslations("Contact.tabs");
  const [tab, setTab] = useState<"inquiry" | "quote">(
    initialService ? "quote" : "inquiry",
  );

  const btn = (active: boolean) =>
    `min-h-12 flex-1 px-3 py-2 text-xs font-semibold uppercase leading-tight tracking-[0.18em] transition-colors ${
      active
        ? "bg-gold text-ink"
        : "border border-hair text-soft hover:border-gold hover:text-gold"
    }`;

  return (
    <div>
      <div role="group" aria-label={t("label")} className="mb-8 flex gap-2">
        <button
          type="button"
          aria-pressed={tab === "inquiry"}
          onClick={() => setTab("inquiry")}
          className={btn(tab === "inquiry")}
        >
          {t("inquiry")}
        </button>
        <button
          type="button"
          aria-pressed={tab === "quote"}
          onClick={() => setTab("quote")}
          className={btn(tab === "quote")}
        >
          {t("quote")}
        </button>
      </div>

      <div hidden={tab !== "inquiry"}>
        <InquiryForm />
      </div>
      <div hidden={tab !== "quote"}>
        <QuotationForm initialService={initialService} />
      </div>
    </div>
  );
}