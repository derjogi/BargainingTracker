<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { STATUSES } from '$lib/agreement';
	import type { AgreementFilters } from '$lib/server/agreements';

	let {
		filters,
		options,
		onAdd
	}: {
		filters: AgreementFilters;
		options: { industries: string[]; regions: string[]; organisers: string[] };
		onAdd: () => void;
	} = $props();

	function applyFilter(key: string, value: string) {
		const params = new URLSearchParams(page.url.searchParams);
		if (value) params.set(key, value);
		else params.delete(key);
		goto(`?${params.toString()}`, { keepFocus: true, noScroll: true });
	}

	const exportHref = $derived(`/export?${page.url.searchParams.toString()}`);
	const hasFilters = $derived(
		Boolean(filters.industry || filters.region || filters.status || filters.organiser)
	);
</script>

<section class="mb-4 flex flex-wrap items-end gap-3">
	<label class="flex flex-col text-xs font-medium text-slate-600">
		Industry
		<select
			class="mt-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
			value={filters.industry ?? ''}
			onchange={(e) => applyFilter('industry', e.currentTarget.value)}
		>
			<option value="">All</option>
			{#each options.industries as v (v)}<option>{v}</option>{/each}
		</select>
	</label>

	<label class="flex flex-col text-xs font-medium text-slate-600">
		Region
		<select
			class="mt-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
			value={filters.region ?? ''}
			onchange={(e) => applyFilter('region', e.currentTarget.value)}
		>
			<option value="">All</option>
			{#each options.regions as v (v)}<option>{v}</option>{/each}
		</select>
	</label>

	<label class="flex flex-col text-xs font-medium text-slate-600">
		Status
		<select
			class="mt-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
			value={filters.status ?? ''}
			onchange={(e) => applyFilter('status', e.currentTarget.value)}
		>
			<option value="">All</option>
			{#each STATUSES as v (v)}<option>{v}</option>{/each}
		</select>
	</label>

	<label class="flex flex-col text-xs font-medium text-slate-600">
		Organiser
		<select
			class="mt-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
			value={filters.organiser ?? ''}
			onchange={(e) => applyFilter('organiser', e.currentTarget.value)}
		>
			<option value="">All</option>
			{#each options.organisers as v (v)}<option>{v}</option>{/each}
		</select>
	</label>

	{#if hasFilters}
		<button
			class="rounded-md px-2 py-1.5 text-sm text-slate-500 underline hover:text-slate-700"
			onclick={() => goto('?', { noScroll: true })}
		>
			Clear filters
		</button>
	{/if}

	<div class="ml-auto flex gap-2">
		<a
			href="/import"
			class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
		>
			Import CSV
		</a>
		<a
			href={exportHref}
			class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
		>
			Export CSV
		</a>
		<button
			class="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
			onclick={onAdd}
		>
			+ Add agreement
		</button>
	</div>
</section>
