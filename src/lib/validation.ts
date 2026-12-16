import { z } from "zod";

export const PROJECT_TYPES = [
  "residential",
  "commercial",
  "renovation",
  "interior",
  "other",
] as const;
export const CONTACT_METHODS = [
  "phone",
  "whatsapp",
  "telegram",
  "email",
] as const;
export const PROPERTY_TYPES = [
  "villa",
  "apartment",
  "office",
  "retail",
  "hospitality",
  "other",
] as const;
export const SERVICE_KEYS = [
  "architecture",
  "interiors",
  "workshop",
  "designBuild",
  "consultation",
] as const;

const oneOf = (list: readonly string[]) => (v: string) => list.includes(v);

const fullName = z.string().trim().min(2, "required").max(120, "tooLong");
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9\s\-()]{7,20}$/, "phone");
const email = z
  .string()
  .trim()
  .max(200, "tooLong")
  .refine(
    (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
    "emailInvalid",
  );
const optionalText = (max: number) => z.string().trim().max(max, "tooLong");
const longText = z.string().trim().min(10, "short").max(4000, "tooLong");
const locale = z.string().transform((v) => (v === "am" ? "am" : "en"));

export const inquirySchema = z.object({
  fullName,
  phone,
  email,
  projectType: z.string().refine(oneOf(PROJECT_TYPES), "required"),
  projectLocation: optionalText(200),
  message: longText,
  preferredContact: z.string().refine(oneOf(CONTACT_METHODS), "required"),
  locale,
});

export const quotationSchema = z.object({
  fullName,
  phone,
  email,
  projectCategory: z.string().refine(oneOf(PROJECT_TYPES), "required"),
  propertyType: z.string().refine(oneOf(PROPERTY_TYPES), "required"),
  approximateSize: optionalText(80),
  location: z.string().trim().min(2, "required").max(200, "tooLong"),
  services: z
    .array(z.string().refine(oneOf(SERVICE_KEYS), "servicesRequired"))
    .min(1, "servicesRequired"),
  budgetRange: optionalText(80),
  description: longText,
  locale,
});