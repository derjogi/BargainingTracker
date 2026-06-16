import { validateAgreement } from '$lib/agreement';
import {
	createAgreement,
	deleteAgreement,
	filterOptions,
	listAgreements,
	updateAgreement,
	type AgreementFilters
} from '$lib/server/agreements';
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

function readFilters(url: URL): AgreementFilters {
	const get = (k: string) => url.searchParams.get(k)?.trim() || undefined;
	return {
		industry: get('industry'),
		region: get('region'),
		status: get('status'),
		organiser: get('organiser')
	};
}

export const load: PageServerLoad = ({ url }) => {
	const filters = readFilters(url);
	return {
		agreements: listAgreements(filters),
		options: filterOptions(),
		filters
	};
};

export const actions: Actions = {
	create: async ({ request }) => {
		const raw = Object.fromEntries(await request.formData());
		const { values, errors } = validateAgreement(raw);
		if (Object.keys(errors).length) return fail(400, { action: 'create', errors, values });
		createAgreement(values);
		return { success: true };
	},

	update: async ({ request }) => {
		const raw = Object.fromEntries(await request.formData());
		const id = Number(raw.id);
		if (!Number.isInteger(id)) return fail(400, { action: 'update', formError: 'Missing record id.' });
		const { values, errors } = validateAgreement(raw);
		if (Object.keys(errors).length) return fail(400, { action: 'update', id, errors, values });
		updateAgreement(id, values);
		return { success: true };
	},

	delete: async ({ request }) => {
		const raw = Object.fromEntries(await request.formData());
		const id = Number(raw.id);
		if (!Number.isInteger(id)) return fail(400, { formError: 'Missing record id.' });
		deleteAgreement(id);
		return { success: true };
	}
};
