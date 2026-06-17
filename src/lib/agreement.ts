// Shared domain types, constants, and validation used by both server and client.

export const STATUSES = [
  "Active",
  "In Bargaining",
  "Ratified",
  "Expired",
] as const;
export type Status = (typeof STATUSES)[number];

export interface Agreement {
  id: number;
  employer: string;
  industry: string;
  region: string;
  expiry_date: string; // YYYY-MM-DD (always normalized to this format)
  status: Status;
  organiser_name: string;
  organiser_email: string;
  estimated_members: number | null;
  notes: string;
  last_updated: string; // YYYY-MM-DD (always normalized to this format)
}

/** Omit ID (they're generated automatically)
 *  Theoretically the same for last_updated, but CSV imports might provide last_updated fields.
 */
export type AgreementInput = Omit<Agreement, "id">;

export type ImportRowErrors = Partial<Record<keyof AgreementInput, string>>;

export const EXPIRING_SOON_DAYS = 90;

/** Today's date as YYYY-MM-DD in New Zealand (Pacific/Auckland). */
export function todayNZ(): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Pacific/Auckland",
  }).format(new Date());
}

function asUTC(isoDate: string): number {
  const parts = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parts) return NaN;
  const year = Number(parts[1]);
  const month = Number(parts[2]) - 1;
  const day = Number(parts[3]);
  return Date.UTC(year, month, day);
}

/** Whole days from now until the given ISO date. Negative if already expired. */
export function daysUntil(isoDate: string): number {
  const today = asUTC(todayNZ());
  const target = asUTC(isoDate);
  if (Number.isNaN(today) || Number.isNaN(target)) return NaN;
  return Math.round((target - today) / 86_400_000);
}

/** Expiring within the next EXPIRING_SOON_DAYS days (and not already past). */
export function isExpiringSoon(isoDate: string): boolean {
  const d = daysUntil(isoDate);
  return d >= 0 && d <= EXPIRING_SOON_DAYS;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Convert any date format to YYYY-MM-DD, or return null if invalid. */
export function normalizeDate(input: string): string | null {
  if (!input) return null;

  // If already in YYYY-MM-DD format, return as-is
  if (DATE_RE.test(input)) return input;

  // Try parsing the date
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return null;

  // Format as YYYY-MM-DD using UTC to avoid timezone issues
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export type ValidationErrors = Partial<Record<keyof AgreementInput, string>>;

/** Validate form values. Returns { values, errors }. */
export function validateAgreement(raw: Record<string, unknown>): {
  values: AgreementInput;
  errors: ValidationErrors;
} {
  const errors: ValidationErrors = {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const employer = str(raw.employer);
  const industry = str(raw.industry);
  const region = str(raw.region);
  const expiry_date_raw = str(raw.expiry_date);
  const status_raw = str(raw.status);
  const organiser_name = str(raw.organiser_name);
  const organiser_email = str(raw.organiser_email);
  const members_raw = str(raw.estimated_members);
  const notes = str(raw.notes);
  const last_updated_raw = str(raw.last_updated);

  if (!employer) errors.employer = "Employer is required.";
  if (!industry) errors.industry = "Industry is required.";
  if (!region) errors.region = "Region is required.";

  let expiry_date = "";
  if (!expiry_date_raw) {
    errors.expiry_date = "Expiry date is required.";
  } else {
    const normalized = normalizeDate(expiry_date_raw);
    if (!normalized) {
      errors.expiry_date =
        "Expiry date must be a valid date (YYYY-MM-DD or other common format).";
    } else {
      expiry_date = normalized;
    }
  }

  const status = STATUSES.includes(status_raw as Status)
    ? (status_raw as Status)
    : ("" as Status);
  if (!status_raw) errors.status = "Status is required.";
  else if (!status) errors.status = "Status is invalid.";

  if (!organiser_name) errors.organiser_name = "Organiser name is required.";

  if (!organiser_email) errors.organiser_email = "Organiser email is required.";
  else if (!EMAIL_RE.test(organiser_email))
    errors.organiser_email = "Organiser email is invalid.";

  let estimated_members: number | null = null;
  if (members_raw) {
    const n = Number(members_raw);
    if (!Number.isInteger(n) || n < 0)
      errors.estimated_members = "Members must be a whole number ≥ 0.";
    else estimated_members = n;
  }

  let last_updated = "";
  if (last_updated_raw) {
    const normalized = normalizeDate(last_updated_raw);
    if (!normalized) {
      errors.last_updated =
        "Last updated must be a valid date (YYYY-MM-DD or other common format).";
    } else {
      last_updated = normalized;
    }
  }

  return {
    values: {
      employer,
      industry,
      region,
      expiry_date,
      status: status || (status_raw as Status),
      organiser_name,
      organiser_email,
      estimated_members,
      notes,
      last_updated,
    },
    errors,
  };
}
