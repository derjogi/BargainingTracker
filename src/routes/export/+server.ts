import type { Agreement } from '$lib/agreement';
import { listAgreements, type AgreementFilters } from '$lib/server/agreements';
import type { RequestHandler } from './$types';

const COLUMNS: { key: keyof Agreement; label: string }[] = [
	{ key: 'employer', label: 'Employer' },
	{ key: 'industry', label: 'Industry' },
	{ key: 'region', label: 'Region' },
	{ key: 'expiry_date', label: 'Expiry Date' },
	{ key: 'status', label: 'Status' },
	{ key: 'organiser_name', label: 'Organiser Name' },
	{ key: 'organiser_email', label: 'Organiser Email' },
	{ key: 'estimated_members', label: 'Estimated Members' },
	{ key: 'notes', label: 'Notes' },
	{ key: 'last_updated', label: 'Last Updated' }
];

function csvCell(value: unknown): string {
	const s = value == null ? '' : String(value);
	return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// Mirrors the table's filters & sort so the export matches the current view.
export const GET: RequestHandler = ({ url }) => {
	const get = (k: string) => url.searchParams.get(k)?.trim() || undefined;
	const filters: AgreementFilters = {
		industry: get('industry'),
		region: get('region'),
		status: get('status'),
		organiser: get('organiser')
	};

	const rows = listAgreements(filters);
	const header = COLUMNS.map((c) => csvCell(c.label)).join(',');
	const body = rows.map((r) => COLUMNS.map((c) => csvCell(r[c.key])).join(',')).join('\n');
	const csv = `${header}\n${body}\n`;

	return new Response(csv, {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': `attachment; filename="agreements-${new Date().toISOString().slice(0, 10)}.csv"`
		}
	});
};
