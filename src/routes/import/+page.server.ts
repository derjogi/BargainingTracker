import { validateAgreement, type AgreementInput } from '$lib/agreement';
import { importAgreements } from '$lib/server/agreements';
import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	run: async ({ request }) => {
		const formData = await request.formData();
		const payload = formData.get('payload');
		const duplicateMode = formData.get('duplicateMode');
		if (typeof payload !== 'string') return fail(400, { formError: 'No data submitted.' });

		let rows: Record<string, unknown>[];
		try {
			rows = JSON.parse(payload);
		} catch {
			return fail(400, { formError: 'Could not read the submitted data.' });
		}
		if (!Array.isArray(rows) || rows.length === 0) {
			return fail(400, { formError: 'No rows to import.' });
		}

		const mode = duplicateMode === 'ignore' ? 'ignore' : 'update';

		// Validate every row; import is all-or-nothing so a partial file can't
		// silently load half its records.
		const valid: AgreementInput[] = [];
		const rowErrors: { row: number; messages: string[] }[] = [];
		rows.forEach((raw, i) => {
			const { values, errors } = validateAgreement(raw);
			const messages = Object.values(errors);
			if (messages.length) rowErrors.push({ row: i + 1, messages });
			else valid.push(values);
		});

		if (rowErrors.length) {
			return fail(400, { total: rows.length, imported: 0, rowErrors });
		}

		const imported = importAgreements(valid, mode);
		return { imported };
	}
};
