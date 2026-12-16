import { z } from "zod";

export const CATEGORIES = [
  "residential",
  "commercial",
  "renovation",
  "interior",
  "workshop",
  "other",
] as const;

export const CATEGORY_LABEL: Record<string, string> = {
  residential: "Residential",
  commercial: "Commercial",
  renovation: "Renovation",
  interior: "Interior design",
  workshop: "Workshop",
  other: "Other",
};

export const PROJECT_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const PROJECT_STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const opt = (max: number) =>
  z.string().trim().max(max, `Maximum ${max} characters.`);

export const projectSchema = z.object({
  titleEn: z
    .string()
    .trim()
    .min(2, "Enter an English title.")
    .max(140, "Maximum 140 characters."),
  titleAm: opt(140),
  summaryEn: opt(300),
  summaryAm: opt(300),
  descriptionEn: opt(6000),
  descriptionAm: opt(6000),
  category: z.enum(CATEGORIES, { message: "Choose a category." }),
  location: opt(120),
  year: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (/^\d{4}$/.test(v) && +v >= 1990 && +v <= 2100),
      "Enter a 4-digit year.",
    ),
  slug: z
    .string()
    .trim()
    .max(80, "Maximum 80 characters.")
    .refine(
      (v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v),
      "Use lowercase letters, numbers and hyphens only.",
    ),
  featured: z.boolean(),
});