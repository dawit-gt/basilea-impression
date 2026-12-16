import { z } from "zod";

export const SHOWCASE_CATEGORIES = [
  "residential",
  "commercial",
  "renovation",
  "interior",
  "workshop",
  "in_progress",
  "before_after",
] as const;

export const SHOWCASE_CATEGORY_LABEL: Record<string, string> = {
  residential: "Residential",
  commercial: "Commercial",
  renovation: "Renovation",
  interior: "Interior design",
  workshop: "Workshop",
  in_progress: "In progress",
  before_after: "Before & after",
};

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

export type VideoRef = { provider: "youtube" | "vimeo"; id: string };

export function parseVideoUrl(raw: string): VideoRef | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;

  const host = u.hostname.replace(/^www\./, "").replace(/^m\./, "");

  let id = "";
  if (host === "youtu.be") {
    id = u.pathname.slice(1).split("/")[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") {
      id = u.searchParams.get("v") ?? "";
    } else {
      id = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? "";
    }
  }
  if (YT_ID.test(id)) return { provider: "youtube", id };

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/(?:\/video)?\/(\d{6,12})(?:\/|$)/);
    if (m) return { provider: "vimeo", id: m[1] };
  }
  return null;
}

export function embedUrl(provider: string, id: string) {
  return provider === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}?rel=0`
    : `https://player.vimeo.com/video/${id}`;
}

export function youtubeThumb(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

const opt = (max: number) =>
  z.string().trim().max(max, `Maximum ${max} characters.`);

export const showcaseSchema = z.object({
  kind: z.enum(["photo", "video"]),
  titleEn: z
    .string()
    .trim()
    .min(2, "Enter an English title.")
    .max(140, "Maximum 140 characters."),
  titleAm: opt(140),
  captionEn: opt(400),
  captionAm: opt(400),
  category: z.enum(SHOWCASE_CATEGORIES, { message: "Choose a category." }),
  altEn: opt(200),
  altAm: opt(200),
  videoUrl: opt(300),
});