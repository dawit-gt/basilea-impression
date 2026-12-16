export const KINDS = {
  inquiries: {
    table: "inquiries",
    title: "Inquiries",
    singular: "Inquiry",
    statuses: ["NEW", "IN_REVIEW", "CONTACTED", "CLOSED"],
    newStatus: "NEW",
    fields: [
      ["Phone", "phone"],
      ["Email", "email"],
      ["Project type", "project_type"],
      ["Project location", "project_location"],
      ["Preferred contact", "preferred_contact"],
      ["Language", "locale"],
      ["Message", "message"],
    ],
  },
  quotations: {
    table: "quotation_requests",
    title: "Quotation requests",
    singular: "Quotation request",
    statuses: ["REQUESTED", "IN_REVIEW", "SENT", "ACCEPTED", "DECLINED"],
    newStatus: "REQUESTED",
    fields: [
      ["Phone", "phone"],
      ["Email", "email"],
      ["Project category", "project_category"],
      ["Property type", "property_type"],
      ["Approximate size", "approximate_size"],
      ["Location", "location"],
      ["Services", "services"],
      ["Budget range", "budget_range"],
      ["Language", "locale"],
      ["Description", "description"],
    ],
  },
} as const;

export type KindKey = keyof typeof KINDS;

export function isKind(v: string): v is KindKey {
  return Object.hasOwn(KINDS, v);
}

export const STATUS_LABEL: Record<string, string> = {
  NEW: "New",
  IN_REVIEW: "In review",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
  REQUESTED: "Requested",
  SENT: "Quote sent",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
};

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    dateStyle: "medium",
    timeStyle: "short",
  });
}