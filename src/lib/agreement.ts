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
  expiry_date: string; // ISO YYYY-MM-DD
  status: Status;
  organiser_name: string;
  organiser_email: string;
  estimated_members: number | null;
  notes: string;
  last_updated: string; // ISO datetime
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

/** Whole days from today (NZ) until the given ISO date. Negative if already expired. */
export function daysUntil(isoDate: string): number {
  const today = new Date(`${todayNZ()}T00:00:00Z`).getTime();
  const target = new Date(`${isoDate}T00:00:00Z`).getTime();
  return Math.round((target - today) / 86_400_000);
}

/** Expiring within the next EXPIRING_SOON_DAYS days (and not already past). */
export function isExpiringSoon(isoDate: string): boolean {
  const d = daysUntil(isoDate);
  return d >= 0 && d <= EXPIRING_SOON_DAYS;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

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
  const expiry_date = str(raw.expiry_date);
  const statusRaw = str(raw.status);
  const organiser_name = str(raw.organiser_name);
  const organiser_email = str(raw.organiser_email);
  const membersRaw = str(raw.estimated_members);
  const notes = str(raw.notes);
  const last_updated = str(raw.last_updated);

  if (!employer) errors.employer = "Employer is required.";
  if (!industry) errors.industry = "Industry is required.";
  if (!region) errors.region = "Region is required.";

  if (!expiry_date) {
    errors.expiry_date = "Expiry date is required.";
  } else if (
    !DATE_RE.test(expiry_date) ||
    Number.isNaN(Date.parse(expiry_date))
  ) {
    errors.expiry_date = "Expiry date must be a valid date (YYYY-MM-DD).";
  }

  const status = STATUSES.includes(statusRaw as Status)
    ? (statusRaw as Status)
    : ("" as Status);
  if (!statusRaw) errors.status = "Status is required.";
  else if (!status) errors.status = "Status is invalid.";

  if (!organiser_name) errors.organiser_name = "Organiser name is required.";

  if (!organiser_email) errors.organiser_email = "Organiser email is required.";
  else if (!EMAIL_RE.test(organiser_email))
    errors.organiser_email = "Organiser email is invalid.";

  let estimated_members: number | null = null;
  if (membersRaw) {
    const n = Number(membersRaw);
    if (!Number.isInteger(n) || n < 0)
      errors.estimated_members = "Members must be a whole number ≥ 0.";
    else estimated_members = n;
  }

  if (
    last_updated &&
    (!DATE_RE.test(last_updated) || Number.isNaN(Date.parse(last_updated)))
  ) {
		errors.last_updated = "Last updated must be a valid date (YYYY-MM-DD)";
  }

  return {
    values: {
      employer,
      industry,
      region,
      expiry_date,
      status: status || (statusRaw as Status),
      organiser_name,
      organiser_email,
      estimated_members,
      notes,
      last_updated,
    },
    errors,
  };
}
