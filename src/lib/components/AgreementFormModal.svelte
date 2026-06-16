<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { STATUSES, type AgreementInput, type ValidationErrors } from '$lib/agreement';

	let {
		mode,
		editingId,
		initial,
		onClose
	}: {
		mode: 'create' | 'edit';
		editingId: number | null;
		initial: AgreementInput;
		onClose: () => void;
	} = $props();

	let values = $state<AgreementInput>({ ...initial });
	let errors = $state<ValidationErrors>({});
	let formError = $state<string | null>(null);

	const handleSubmit: SubmitFunction = () => {
		return async ({ result, update }) => {
			if (result.type === 'failure') {
				errors = (result.data?.errors as ValidationErrors) ?? {};
				formError = (result.data?.formError as string) ?? null;
			} else if (result.type === 'success') {
				onClose();
			}
			await update({ reset: false });
		};
	};
</script>

<div class="fixed inset-0 z-10 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
	<div class="my-8 w-full max-w-2xl rounded-xl bg-white shadow-xl">
		<div class="flex items-center justify-between border-b border-slate-200 px-6 py-4">
			<h3 class="text-lg font-semibold">{mode === 'create' ? 'Add agreement' : 'Edit agreement'}</h3>
			<button class="text-slate-400 hover:text-slate-700" onclick={onClose} aria-label="Close">✕</button>
		</div>

		<form
			method="POST"
			action={mode === 'create' ? '?/create' : '?/update'}
			use:enhance={handleSubmit}
			class="grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-2"
		>
			{#if mode === 'edit'}
				<input type="hidden" name="id" value={editingId} />
			{/if}

			{#if formError}
				<p class="sm:col-span-2 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{formError}</p>
			{/if}

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Employer *
				<input name="employer" bind:value={values.employer} class="field" />
				{#if errors.employer}<span class="err">{errors.employer}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Industry *
				<input name="industry" bind:value={values.industry} class="field" />
				{#if errors.industry}<span class="err">{errors.industry}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Region *
				<input name="region" bind:value={values.region} class="field" />
				{#if errors.region}<span class="err">{errors.region}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Expiry date *
				<input type="date" name="expiry_date" bind:value={values.expiry_date} class="field" />
				{#if errors.expiry_date}<span class="err">{errors.expiry_date}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Status *
				<select name="status" bind:value={values.status} class="field">
					{#each STATUSES as s (s)}<option>{s}</option>{/each}
				</select>
				{#if errors.status}<span class="err">{errors.status}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Estimated members
				<input
					type="number"
					min="0"
					name="estimated_members"
					value={values.estimated_members ?? ''}
					class="field"
				/>
				{#if errors.estimated_members}<span class="err">{errors.estimated_members}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Organiser name *
				<input name="organiser_name" bind:value={values.organiser_name} class="field" />
				{#if errors.organiser_name}<span class="err">{errors.organiser_name}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700">
				Organiser email *
				<input name="organiser_email" bind:value={values.organiser_email} class="field" />
				{#if errors.organiser_email}<span class="err">{errors.organiser_email}</span>{/if}
			</label>

			<label class="flex flex-col text-sm font-medium text-slate-700 sm:col-span-2">
				Notes
				<textarea name="notes" rows="3" bind:value={values.notes} class="field"></textarea>
			</label>

			<div class="flex justify-end gap-2 sm:col-span-2">
				<button
					type="button"
					class="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
					onclick={onClose}
				>
					Cancel
				</button>
				<button class="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
					{mode === 'create' ? 'Create' : 'Save changes'}
				</button>
			</div>
		</form>
	</div>
</div>

<style>
	@reference "tailwindcss";
	.field {
		@apply mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-slate-500 focus:outline-none;
	}
	.err {
		@apply mt-1 text-xs font-normal text-rose-600;
	}
</style>
