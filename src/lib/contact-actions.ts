"use server";

import type { ZodError } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { inquirySchema, quotationSchema } from "@/lib/validation";

export type FormState = {
  status: "idle" | "success" | "error";
  errors?: Record<string, string>;
  values?: Record<string, string | string[]>;
  formError?: "tooMany" | "server";
};

const MAX_PER_HOUR = 3;

function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

function looksLikeBot(fd: FormData) {
  if (str(fd, "website") !== "") return true;
  const started = Number(str(fd, "startedAt"));
  return started > 0 && Date.now() - started < 3000;
}

function toErrors(error: ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

async function tooManyRecent(
  db: ReturnType<typeof createAdminClient>,
  table: "inquiries" | "quotation_requests",
  phone: string,
) {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("phone", phone)
    .gte("created_at", since);
  return (count ?? 0) >= MAX_PER_HOUR;
}

export async function submitInquiry(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  // Bots get a fake success and nothing is saved
  if (looksLikeBot(fd)) return { status: "success" };

  const values = {
    fullName: str(fd, "fullName"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    projectType: str(fd, "projectType"),
    projectLocation: str(fd, "projectLocation"),
    message: str(fd, "message"),
    preferredContact: str(fd, "preferredContact"),
    locale: str(fd, "locale"),
  };

  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", errors: toErrors(parsed.error), values };
  }
  const d = parsed.data;

  const db = createAdminClient();
  if (await tooManyRecent(db, "inquiries", d.phone)) {
    return { status: "error", formError: "tooMany", values };
  }

  const { error } = await db.from("inquiries").insert({
    full_name: d.fullName,
    phone: d.phone,
    email: d.email || null,
    project_type: d.projectType,
    project_location: d.projectLocation || null,
    message: d.message,
    preferred_contact: d.preferredContact,
    locale: d.locale,
  });

  if (error) {
    console.error("inquiry insert failed", error.code);
    return { status: "error", formError: "server", values };
  }
  return { status: "success" };
}

export async function submitQuotation(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  if (looksLikeBot(fd)) return { status: "success" };

  const services = fd
    .getAll("services")
    .filter((v): v is string => typeof v === "string");

  const values = {
    fullName: str(fd, "fullName"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    projectCategory: str(fd, "projectCategory"),
    propertyType: str(fd, "propertyType"),
    approximateSize: str(fd, "approximateSize"),
    location: str(fd, "location"),
    services,
    budgetRange: str(fd, "budgetRange"),
    description: str(fd, "description"),
    locale: str(fd, "locale"),
  };

  const parsed = quotationSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", errors: toErrors(parsed.error), values };
  }
  const d = parsed.data;

  const db = createAdminClient();
  if (await tooManyRecent(db, "quotation_requests", d.phone)) {
    return { status: "error", formError: "tooMany", values };
  }

  const { error } = await db.from("quotation_requests").insert({
    full_name: d.fullName,
    phone: d.phone,
    email: d.email || null,
    project_category: d.projectCategory,
    property_type: d.propertyType,
    approximate_size: d.approximateSize || null,
    location: d.location,
    services: d.services,
    budget_range: d.budgetRange || null,
    description: d.description,
    locale: d.locale,
  });

  if (error) {
    console.error("quotation insert failed", error.code);
    return { status: "error", formError: "server", values };
  }
  return { status: "success" };
}