<script lang="ts">
	import { daysUntil, type Agreement } from '$lib/agreement';

	let { items }: { items: Agreement[] } = $props();
</script>

<section class="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
	<h2 class="text-lg font-semibold text-amber-900">Expiring in the next 90 days</h2>
	<p class="text-sm text-amber-700">
		{items.length} agreement{items.length === 1 ? '' : 's'} need attention.
	</p>

	{#if items.length}
		<ul class="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
			{#each items as a (a.id)}
				<li class="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm">
					<div class="min-w-0">
						<div class="truncate font-medium">{a.employer}</div>
						<div class="text-xs text-slate-500">{a.expiry_date} · {a.organiser_name}</div>
					</div>
					<span class="ml-2 shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
						{daysUntil(a.expiry_date)}d
					</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-3 text-sm text-amber-700">Nothing expiring soon. 🎉</p>
	{/if}
</section>
