// Import configuration: the canonical fields we import into, plus header
// auto-detection so common spreadsheet column names map automatically and the
// user only needs to resolve the leftovers manually.

export const IMPORT_FIELDS = [
  { key: "employer", label: "Employer", required: true },
  { key: "industry", label: "Industry", required: true },
  { key: "region", label: "Region", required: true },
  { key: "expiry_date", label: "Expiry date", required: true },
  { key: "status", label: "Status", required: true },
  { key: "organiser_name", label: "Organiser name", required: true },
  { key: "organiser_email", label: "Organiser email", required: true },
  { key: "estimated_members", label: "Estimated members", required: false },
  { key: "last_updated", label: "Last updated date", required: false },
  { key: "notes", label: "Notes", required: false },
] as const;

export type ImportField = (typeof IMPORT_FIELDS)[number]["key"];

// Known aliases (normalised) for each canonical field.
// Used to map headers to import fields when users import slightly modified/different CSVs
const ALIASES: Record<ImportField, string[]> = {
  employer: [
    "employer",
    "employer name",
    "company",
    "organisation",
    "organization",
    "business",
  ],
  industry: ["industry", "sector"],
  region: ["region", "location", "area"],
  expiry_date: [
    "expiry date",
    "cea expiry date",
    "expiry",
    "expires",
    "expiration date",
    "end date",
  ],
  status: ["status", "state", "stage"],
  organiser_name: [
    "organiser",
    "organizer",
    "lead organiser",
    "organiser name",
    "lead",
    "contact name",
  ],
  organiser_email: ["organiser email", "lead email", "email", "contact email"],
  estimated_members: [
    "estimated members",
    "estimated member coverage",
    "members",
    "member coverage",
    "membership",
    "coverage",
  ],
  last_updated: [
    "last updated",
    "date last updated",
    "last updated date",
    "updated",
    "last update",
  ],
  notes: ["notes", "note", "comments", "comment", "remarks"],
};

export function normalizeHeader(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type Mapping = Record<ImportField, string | null>;

/**
 * Best-effort mapping of each canonical field to a CSV header name.
 * Exact alias matches first, then a looser substring match, never assigning the
 * same header twice. Unresolved fields are left null for the user to set.
 */
export function autoMap(headers: string[]): Mapping {
  const norm = headers.map(normalizeHeader);
  const used = new Set<number>();
  const map = {} as Mapping;

  // pass 1: exact alias match
  for (const { key } of IMPORT_FIELDS) {
    const aliases = ALIASES[key].map(normalizeHeader);
    const idx = norm.findIndex(
      (h, i) => !used.has(i) && h !== "" && aliases.includes(h),
    );
    map[key] = idx === -1 ? null : headers[idx];
    if (idx !== -1) used.add(idx);
  }
  // pass 2: substring match for the still-unmapped fields
  for (const { key } of IMPORT_FIELDS) {
    if (map[key] != null) continue;
    const aliases = ALIASES[key].map(normalizeHeader);
    const idx = norm.findIndex(
      (h, i) =>
        !used.has(i) &&
        h !== "" &&
        aliases.some((a) => h.includes(a) || a.includes(h)),
    );
    map[key] = idx === -1 ? null : headers[idx];
    if (idx !== -1) used.add(idx);
  }

  return map;
}

/** Turn raw CSV rows into canonical { field: value } objects using the mapping. */
export function applyMapping(
  rows: Record<string, string>[],
  mapping: Mapping,
): Record<ImportField, string>[] {
  return rows.map((row) => {
    const obj = {} as Record<ImportField, string>;
    for (const { key } of IMPORT_FIELDS) {
      const header = mapping[key];
      obj[key] = header == null ? "" : (row[header] ?? "").trim();
    }
    return obj;
  });
}
