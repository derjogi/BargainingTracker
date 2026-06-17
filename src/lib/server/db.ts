import Database from "better-sqlite3";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseCsvBuffer } from "./csv.js";
import { autoMap, applyMapping } from "$lib/import";
import { validateAgreement, todayNZ } from "$lib/agreement";

const DB_PATH = process.env.DATABASE_PATH ?? "data/agreements.db";

mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
	CREATE TABLE IF NOT EXISTS agreements (
		id                INTEGER PRIMARY KEY AUTOINCREMENT,
		employer          TEXT    NOT NULL,
		industry          TEXT    NOT NULL,
		region            TEXT    NOT NULL,
		expiry_date       TEXT    NOT NULL,
		status            TEXT    NOT NULL,
		organiser_name    TEXT    NOT NULL,
		organiser_email   TEXT    NOT NULL,
		estimated_members INTEGER,
		notes             TEXT    NOT NULL DEFAULT '',
		last_updated      TEXT    NOT NULL
	);

	CREATE UNIQUE INDEX IF NOT EXISTS agreements_unique_employer_region_industry
		ON agreements (employer, region, industry);
`);

await seedIfEmpty();

/** Seed the database from data/seed.csv on first run. */
async function seedIfEmpty() {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM agreements").get() as {
    n: number;
  };
  if (n > 0) return;

  const seedPath = join(dirname(DB_PATH), "seed.csv");
  if (!existsSync(seedPath)) return;

  const buffer = readFileSync(seedPath);
  const rawRows = await parseCsvBuffer(buffer);
  if (rawRows.length === 0) return;

  const mapping = autoMap(Object.keys(rawRows[0]));
  const mappedRows = applyMapping(rawRows, mapping);

  const rowsToInsert = mappedRows
    .map((row) => validateAgreement(row))
    .filter((result) => Object.keys(result.errors).length === 0)
    .map((result) => result.values);

  const insert = db.prepare(`
		INSERT INTO agreements
			(employer, industry, region, expiry_date, status, organiser_name, organiser_email, estimated_members, notes, last_updated)
		VALUES (@employer, @industry, @region, @expiry_date, @status, @organiser_name, @organiser_email, @estimated_members, @notes, @last_updated)
	`);
  const tx = db.transaction((rows: typeof rowsToInsert) => {
    for (const row of rows) {
      insert.run({
        ...row,
        last_updated: row.last_updated || todayNZ(),
      });
    }
  });
  tx(rowsToInsert);
}
