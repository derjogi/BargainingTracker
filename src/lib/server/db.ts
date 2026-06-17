import Database from 'better-sqlite3';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const DB_PATH = process.env.DATABASE_PATH ?? 'data/agreements.db';

mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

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

seedIfEmpty();

/** Insert a handful of sample rows on first run so the UI isn't empty. */
function seedIfEmpty() {
	const { n } = db.prepare('SELECT COUNT(*) AS n FROM agreements').get() as { n: number };
	if (n > 0) return;

	

	const now = new Date().toISOString();
	const iso = (daysFromNow: number) => {
		const d = new Date();
		d.setDate(d.getDate() + daysFromNow);
		return d.toISOString().slice(0, 10);
	};

	const rows = [
		['Auckland City Hospital', 'Healthcare', 'Auckland', iso(30), 'In Bargaining', 'Mere Wikaira', 'mere.wikaira@etu.nz', 1200, 'High priority renewal.'],
		['Wellington Bus Co', 'Transport', 'Wellington', iso(75), 'Active', 'Tane Heke', 'tane.h@etu.nz', 340, ''],
		['Christchurch Cleaners Ltd', 'Property Services', 'Canterbury', iso(120), 'Active', 'Sina Faleolo', 'sina.f@etu.nz', 210, 'Awaiting member meeting.'],
		['Dunedin Aged Care', 'Healthcare', 'Otago', iso(-10), 'Expired', 'Mere Wikaira', 'mere.wikaira@etu.nz', 95, 'Expired — follow up urgently.'],
		['Hamilton Manufacturing', 'Manufacturing', 'Waikato', iso(200), 'Active', 'Raj Patel', 'raj.patel@etu.nz', 560, ''],
		['Tauranga Port Services', 'Transport', 'Bay of Plenty', iso(45), 'In Bargaining', 'Tane Heke', 'tane.h@etu.nz', 180, 'Members balloting next month.']
	];

	const insert = db.prepare(`
		INSERT INTO agreements
			(employer, industry, region, expiry_date, status, organiser_name, organiser_email, estimated_members, notes, last_updated)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`);
	const tx = db.transaction(() => {
		for (const r of rows) insert.run(...r, now);
	});
	tx();
}
