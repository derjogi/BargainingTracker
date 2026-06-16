# Bargaining Tracker

A small local web app for E tū staff to manage and view Collective Employment
Agreements (CEAs) in one place — replacing scattered spreadsheets and emails.

Built with **SvelteKit (Svelte 5)**, **SQLite** (`better-sqlite3`), **TailwindCSS**,
and **Bun**.

## Features

- **List view** of all agreements, sorted by expiry date (soonest first).
- **Add, edit, and delete** records (delete asks for confirmation).
- **"Expiring in the next 90 days"** dashboard card highlighting agreements that
  need attention.
- **Filter** by industry, region, status, and organiser.
- **Export CSV** of the current (filtered) view.
- **Import CSV** with automatic column detection and a manual mapping step for
  any columns that can't be matched automatically.
- **Validation** of required fields, email format, and date format — enforced
  server-side and surfaced inline in the form (and per-row on import).

## Running it

Requires [Bun](https://bun.sh) (developed on 1.3).

```bash
bun install
bun run dev        # http://localhost:5173
```

On first run the app creates a SQLite database at `data/bargaining.db` and seeds
it with a few sample agreements so the UI isn't empty.

### Production-style run

```bash
bun run build
node build         # serves the built app (PORT env var to change port)
```

## Data model

Each agreement record contains: employer, industry, region, expiry date, status,
organiser name, organiser email, estimated members, notes, and an automatically
maintained "last updated" timestamp.

Status is one of: `Active`, `In Bargaining`, `Ratified`, `Expired` (matching the
vocabulary in the supplied dataset).

## Project structure

```
src/
  lib/
    agreement.ts            # shared types, status enum, date helpers, validation
    csv.ts                  # small CSV parser (used by import)
    import.ts               # import field config + header auto-mapping
    components/             # ExpiringSoonCard, FilterBar, AgreementsTable, AgreementFormModal
    server/
      db.ts                 # SQLite connection, schema, seed data
      agreements.ts         # CRUD + bulk import queries + filter options
  routes/
    +page.svelte            # dashboard: composes the components above
    +page.server.ts         # load (list + filters) and create/update/delete actions
    export/+server.ts       # CSV export endpoint (honours current filters)
    import/+page.svelte     # upload -> map columns -> preview -> import
    import/+page.server.ts  # validates every row and bulk-inserts (all-or-nothing)
```

## Importing a CSV

Open **Import CSV** from the dashboard and choose a file. Columns are matched to
the expected fields automatically where the header names are recognisable
(e.g. "Employer Name", "CEA Expiry Date", "Lead Email"); anything left over can
be mapped manually via dropdowns. A live preview validates every row, and import
is **all-or-nothing** — if any row has an error, nothing is imported so a file
can't be partially loaded. Every field is required except Notes.

## Assumptions & decisions

- **Dates are date-only** and stored as ISO `YYYY-MM-DD` strings. String
  comparison sorts and range-checks correctly, so no time-of-day or timestamp
  conversion is needed. "Today" (for the 90-day window) is computed in
  `Pacific/Auckland`, since this is a NZ-only tool.
- **The 90-day window** is inclusive: an agreement counts as expiring soon when
  `today <= expiry_date <= today + 90 days`. Already-expired agreements are shown
  with an "Expired" badge but are not in the expiring-soon card.
- **No authentication / deployment**, per the brief — it runs locally.
- **CSV export reflects the current view** (active filters), so what you export
  matches what you see.
- **Import is all-or-nothing** and uses the file's own "last updated" value. On
  import, estimated members and last-updated are required (per the dataset);
  in the manual add form, members is optional and last-updated is set
  automatically.
- **Delete is permanent** (with a confirmation prompt).

## What I'd do next (out of scope for now)

- JSON / API ingestion for programmatic loading (CSV import is implemented).
- An option to update existing records on import (currently always inserts).
- Per-row **detail page**, document uploads, and an edit/activity history.
- **Pagination or lazy loading** once the dataset grows large (currently loads all
  rows, which is fine for the expected volume).
- **Automated notifications** to organisers ahead of expiry.
- Per-user views / basic auth so organisers can focus on their own agreements.
- Automated tests around the validation and date logic.
```
