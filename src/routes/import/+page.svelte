<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { validateAgreement } from '$lib/agreement';
	import {
		applyMapping,
		autoMap,
		IMPORT_FIELDS,
	} from '$lib/import';
	import type { Mapping } from '$lib/import';

	// First, we import the CSV, which gives us parsed records. 
	// But at that point we don't know yet whether these records map well to our required fields
	// So we take the available headers from the first record, construct a mapping UI (Step 2),
	// and perform some validations (make sure all fields have a mapped value based on the headers).
	// Below that we create a preview (Step 3), and once all errors are resolved the user can import them.
	let parsed = $state<Record<string, string>[] | null>(null);
	let mapping = $state<Mapping | null>(null);
	let duplicateMode = $state<'update' | 'ignore'>('update');
	let fileName = $state('');
	let parseError = $state<string | null>(null);

	type ServerResult =
		| { imported: number }
		| { formError?: string; rowErrors?: { row: number; messages: string[] }[] }
		| null;
	let result = $state<ServerResult>(null);

	async function parseCsvFile(file: File): Promise<Record<string, string>[]> {
		const body = new FormData();
		body.set('file', file);

		const res = await fetch('/import/parse', {
			method: 'POST',
			body,
		});

		if (!res.ok) {
			const errorPayload = await res.json().catch(() => null);
			const message = errorPayload?.error ?? 'Could not parse the CSV file.';
			throw new Error(message);
		}

		return await res.json();
	}

	async function onFile(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		result = null;
		parseError = null;
		if (!file) return;
		fileName = file.name;
		let p: Record<string, string>[];
		try {
			p = await parseCsvFile(file);
		} catch (error) {
			parsed = null;
			mapping = null;
			parseError = error instanceof Error ? error.message : 'Could not parse the CSV file.';
			return;
		}
		if (!p.length) {
			parsed = null;
			mapping = null;
			parseError = 'That file has no data rows.';
			return;
		}
		parsed = p;
		mapping = autoMap(Object.keys(p[0]));
	}

	const parsedHeaders = $derived(parsed ? Object.keys(parsed[0]) : []);

	// Canonical rows built from the current mapping.
	const mappedRows = $derived(parsed && mapping ? applyMapping(parsed, mapping) : []);
	const payloadJson = $derived(JSON.stringify(mappedRows));

	// Client-side validation preview.
	const validation = $derived(
		mappedRows.map((row) => Object.values(validateAgreement(row).errors))
	);
	const invalidRows = $derived(
		validation
			.map((errs, i) => ({ row: i + 1, messages: errs }))
			.filter((r) => r.messages.length)
	);
	const validCount = $derived(mappedRows.length - invalidRows.length);

	const requiredUnmapped = $derived(
		mapping ? IMPORT_FIELDS.filter((f) => f.required && mapping![f.key] == null) : []
	);
	const canImport = $derived(
		Boolean(parsed) && requiredUnmapped.length === 0 && invalidRows.length === 0 && mappedRows.length > 0
	);

	const handleSubmit: SubmitFunction = () => {
		return async ({ result: r, update }) => {
			if (r.type === 'success') {
				result = r.data as ServerResult;
				parsed = null;
				mapping = null;
				fileName = '';
				await invalidateAll();
			} else if (r.type === 'failure') {
				result = r.data as ServerResult;
			}
			await update({ reset: false });
		};
	};
</script>

<div class="mb-6 flex items-center gap-3">
	<a href="/" class="text-sm text-blue-600 hover:underline">← Back to agreements</a>
	<h1 class="text-xl font-semibold">Import agreements from CSV</h1>
</div>

{#if result && 'imported' in result}
	<div class="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
		<p class="font-medium text-emerald-800">Imported {result.imported} agreement{result.imported === 1 ? '' : 's'}.</p>
		<div class="mt-3 flex gap-2">
			<a href="/" class="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700">View agreements</a>
			<button class="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50" onclick={() => (result = null)}>
				Import another file
			</button>
		</div>
	</div>
{:else}
	<!-- Step 1: choose a file -->
	<div class="rounded-xl border border-slate-200 bg-white p-5">
		<label class="block text-sm font-medium text-slate-700">
			CSV file
			<input
				type="file"
				accept=".csv,text/csv"
				onchange={onFile}
				class="mt-2 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-slate-700"
			/>
		</label>
		<p class="mt-2 text-xs text-slate-500">
			Columns are matched automatically where possible. Map any leftovers below. All fields are
			required except Notes.
		</p>
		{#if parseError}<p class="mt-2 text-sm text-rose-600">{parseError}</p>{/if}
	</div>

	{#if parsed && mapping}
		<!-- Step 2: map columns -->
		<div class="mt-6 rounded-xl border border-slate-200 bg-white p-5">
			<h2 class="text-sm font-semibold text-slate-700">Map columns ({fileName})</h2>
			<div class="mt-3 grid gap-3 sm:grid-cols-2">
				{#each IMPORT_FIELDS as field (field.key)}
					<label class="flex items-center justify-between gap-3 text-sm">
						<span class="text-slate-700">
							{field.label}{#if field.required}<span class="text-rose-500"> *</span>{/if}
						</span>
						<select
							class="w-1/2 rounded-md border px-2 py-1.5 text-sm {field.required && mapping[field.key] == null ? 'border-rose-300 bg-rose-50' : 'border-slate-300'}"
							value={mapping[field.key] ?? ''}
							onchange={(e) => {
								const v = e.currentTarget.value;
								mapping = { ...mapping!, [field.key]: v === '' ? null : v };
							}}
						>
							<option value="">— not mapped —</option>
							{#each parsedHeaders as h (h)}
								<option value={h}>{h}</option>
							{/each}
						</select>
					</label>
				{/each}
			</div>
			{#if requiredUnmapped.length}
				<p class="mt-3 text-sm text-rose-600">
					Map these required fields: {requiredUnmapped.map((f) => f.label).join(', ')}.
				</p>
			{/if}
		</div>

		<!-- Step 3: preview + validation -->
		<div class="mt-6 rounded-xl border border-slate-200 bg-white p-5">
			<div class="flex items-center justify-between">
				<h2 class="text-sm font-semibold text-slate-700">
					Preview — {mappedRows.length} row{mappedRows.length === 1 ? '' : 's'}
				</h2>
				<span class="text-sm {invalidRows.length ? 'text-rose-600' : 'text-emerald-600'}">
					{validCount} valid{invalidRows.length ? `, ${invalidRows.length} with errors` : ''}
				</span>
			</div>

			{#if invalidRows.length}
				<ul class="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-md bg-rose-50 p-3 text-xs text-rose-700">
					{#each invalidRows.slice(0, 20) as e (e.row)}
						<li>Row {e.row}: {e.messages.join(' ')}</li>
					{/each}
					{#if invalidRows.length > 20}<li>…and {invalidRows.length - 20} more.</li>{/if}
				</ul>
			{/if}

			<div class="mt-3 overflow-x-auto">
				<table class="w-full text-left text-xs">
					<thead class="text-slate-500">
						<tr>{#each IMPORT_FIELDS as f (f.key)}<th class="px-2 py-1">{f.label}</th>{/each}</tr>
					</thead>
					<tbody class="divide-y divide-slate-100">
						{#each mappedRows.slice(0, 5) as row, i (i)}
							<tr>
								{#each IMPORT_FIELDS as f (f.key)}
									<td class="px-2 py-1 text-slate-700">{row[f.key] || '—'}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
				{#if mappedRows.length > 5}
					<p class="mt-1 text-xs text-slate-400">Showing first 5 rows.</p>
				{/if}
			</div>

			{#if result && 'formError' in result && result.formError}
				<p class="mt-3 text-sm text-rose-600">{result.formError}</p>
			{/if}

			<div class="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
				<p class="font-semibold text-slate-700">Existing record handling</p>
				<p class="mt-1 text-slate-500">Choose what happens when imported rows match an existing employer-region-industry combination.</p>
				<div class="mt-3 space-y-2">
					<label class="flex items-center gap-2">
						<input type="radio" name="duplicateMode" value="update" bind:group={duplicateMode} />
						<span>Update existing rows</span>
					</label>
					<label class="flex items-center gap-2">
						<input type="radio" name="duplicateMode" value="ignore" bind:group={duplicateMode} />
						<span>Ignore duplicate rows</span>
					</label>
				</div>
			</div>

			<form method="POST" action="?/run" use:enhance={handleSubmit} class="mt-4">
				<input type="hidden" name="payload" value={payloadJson} />
				<input type="hidden" name="duplicateMode" value={duplicateMode} />
				<button
					disabled={!canImport}
					class="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
				>
					Import {validCount} agreement{validCount === 1 ? '' : 's'}
				</button>
				{#if !canImport && invalidRows.length}
					<span class="ml-3 text-sm text-slate-500">Fix the errors above before importing.</span>
				{/if}
			</form>
		</div>
	{/if}
{/if}
