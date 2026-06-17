import type { Agreement, AgreementInput } from "$lib/agreement";
import { db } from "./db";

export interface AgreementFilters {
  industry?: string;
  region?: string;
  status?: string;
  organiser?: string;
}

/** List agreements matching the given filters, sorted by expiry date ascending. */
export function listAgreements(filters: AgreementFilters = {}): Agreement[] {
  const where: string[] = [];
  const params: Record<string, string> = {};

  if (filters.industry) {
    where.push("industry = @industry");
    params.industry = filters.industry;
  }
  if (filters.region) {
    where.push("region = @region");
    params.region = filters.region;
  }
  if (filters.status) {
    where.push("status = @status");
    params.status = filters.status;
  }
  if (filters.organiser) {
    where.push("organiser_name = @organiser");
    params.organiser = filters.organiser;
  }

  const sql = `
		SELECT * FROM agreements
		${where.length ? "WHERE " + where.join(" AND ") : ""}
		ORDER BY expiry_date ASC
	`;
  return db.prepare(sql).all(params) as Agreement[];
}

export function getAgreement(id: number): Agreement | undefined {
  return db.prepare("SELECT * FROM agreements WHERE id = ?").get(id) as
    | Agreement
    | undefined;
}

export function createAgreement(input: AgreementInput): number {
  const stmt = db.prepare(`
		INSERT INTO agreements
			(employer, industry, region, expiry_date, status, organiser_name, organiser_email, estimated_members, notes, last_updated)
		VALUES (@employer, @industry, @region, @expiry_date, @status, @organiser_name, @organiser_email, @estimated_members, @notes, @last_updated)
	`);
  const info = stmt.run({ ...input, last_updated: new Date().toISOString() });
  return Number(info.lastInsertRowid);
}

export function updateAgreement(id: number, input: AgreementInput): void {
  db.prepare(
    `
		UPDATE agreements SET
			employer = @employer,
			industry = @industry,
			region = @region,
			expiry_date = @expiry_date,
			status = @status,
			organiser_name = @organiser_name,
			organiser_email = @organiser_email,
			estimated_members = @estimated_members,
			notes = @notes,
			last_updated = @last_updated
		WHERE id = @id
	`,
  ).run({ ...input, id, last_updated: new Date().toISOString() });
}

export function deleteAgreement(id: number): void {
  db.prepare("DELETE FROM agreements WHERE id = ?").run(id);
}

/** Bulk-insert imported rows in a single transaction.
 *  Uses each row's own `last_updated` if provided; otherwise defaults to now.
 */
export type DuplicateMode = "update" | "ignore";

export function importAgreements(
  rows: AgreementInput[],
  mode: DuplicateMode = "update",
): number {
  const sql =
    mode === "ignore"
      ? `
			INSERT OR IGNORE INTO agreements
				(employer, industry, region, expiry_date, status, organiser_name, organiser_email, estimated_members, notes, last_updated)
			VALUES (@employer, @industry, @region, @expiry_date, @status, @organiser_name, @organiser_email, @estimated_members, @notes, @last_updated)
		`
      : `
			INSERT INTO agreements
				(employer, industry, region, expiry_date, status, organiser_name, organiser_email, estimated_members, notes, last_updated)
			VALUES (@employer, @industry, @region, @expiry_date, @status, @organiser_name, @organiser_email, @estimated_members, @notes, @last_updated)
			ON CONFLICT(employer, region, industry) DO UPDATE SET
				expiry_date = excluded.expiry_date,
				status = excluded.status,
				organiser_name = excluded.organiser_name,
				organiser_email = excluded.organiser_email,
				estimated_members = excluded.estimated_members,
				notes = excluded.notes,
				last_updated = excluded.last_updated
		`;

  const stmt = db.prepare(sql);
  let imported = 0;
  const tx = db.transaction((rs: AgreementInput[]) => {
    for (const r of rs) {
      // If the imported row doesn't include a last_updated value, set it to now.
      if (!r.last_updated) r.last_updated = new Date().toISOString();
      const info = stmt.run(r);
      imported += Number(info.changes);
    }
  });
  tx(rows);
  return imported;
}

/** Distinct values for building filter dropdowns. */
export function filterOptions() {
  const col = (c: string) =>
    (
      db
        .prepare(
          `SELECT DISTINCT ${c} AS v FROM agreements WHERE ${c} != '' ORDER BY v`,
        )
        .all() as {
        v: string;
      }[]
    ).map((r) => r.v);
  return {
    industries: col("industry"),
    regions: col("region"),
    organisers: col("organiser_name"),
  };
}
