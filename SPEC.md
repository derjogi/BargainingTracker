# Bargaining Tracker — Implementation Spec

A local app for E tū staff to manage Collective Employment Agreements (CEAs) in one place.

## Stack
- **SvelteKit** (Svelte 5) + **TailwindCSS** — UI & server endpoints
- **SQLite** via `better-sqlite3` — simple local file storage (`data/bargaining.db`)
- **Bun** — package manager & runtime
- Dates stored as ISO `YYYY-MM-DD` strings; "today" computed in `Pacific/Auckland`

## Data model: `agreements`
| field             | type    | notes                                  |
|-------------------|---------|----------------------------------------|
| id                | INTEGER | PK autoincrement                       |
| employer          | TEXT    | required                               |
| industry          | TEXT    | required                               |
| region            | TEXT    | required                               |
| expiry_date       | TEXT    | required, ISO `YYYY-MM-DD`             |
| status            | TEXT    | required, enum (see below)             |
| organiser_name    | TEXT    | required                               |
| organiser_email   | TEXT    | required, valid email                  |
| estimated_members | INTEGER | optional, >= 0                         |
| notes             | TEXT    | optional                               |
| last_updated      | TEXT    | ISO datetime, auto-set on create/edit  |

Status enum: `Active`, `In Bargaining`, `Ratified`, `Expired` (matches the supplied dataset).

## Features (from brief)
1. **List view** — table of agreements, default sort by expiry ascending.
2. **CRUD** — add, edit, delete (with confirmation).
3. **Expiring soon** — dashboard card highlighting agreements expiring within 90 days
   (`today <= expiry_date <= today+90`).
4. **Filters** — by industry, region, status, organiser.
5. **CSV export** — exports the current (filtered/sorted) view.
6. **CSV import** — auto-detect headers, manual mapping fallback, per-row validation,
   all-or-nothing insert. All fields required except notes.
7. **Validation** — required fields, valid email, valid date; shared server-side.

## Out of scope (future work, noted in README)
JSON/API ingestion, import-update of existing rows, document upload, edit history,
notifications, auth, pagination.

## Routes
- `/`            — dashboard: expiring-soon card + filterable table + export + add/edit/delete
- `/export`      — CSV export endpoint (honours current filters)
- `/import`      — upload → map columns → preview → bulk import

## Components (`src/lib/components/`)
ExpiringSoonCard, FilterBar, AgreementsTable, AgreementFormModal — composed by `/+page.svelte`.
