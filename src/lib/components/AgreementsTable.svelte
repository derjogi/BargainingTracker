<script lang="ts">
	import { enhance } from '$app/forms';
	import { daysUntil, type Agreement } from '$lib/agreement';

	let { agreements, onEdit }: { agreements: Agreement[]; onEdit: (a: Agreement) => void } = $props();

	function expiryBadge(a: Agreement) {
		const d = daysUntil(a.expiry_date);
		if (d < 0) return { text: 'Expired', cls: 'bg-rose-100 text-rose-700' };
		if (d <= 90) return { text: `${d}d left`, cls: 'bg-amber-100 text-amber-800' };
		return { text: `${d}d`, cls: 'bg-slate-100 text-slate-600' };
	}

	const fmtMembers = (n: number | null) => (n == null ? '—' : n.toLocaleString());
</script>

<div class="overflow-x-auto rounded-xl border border-slate-200 bg-white">
	<table class="w-full text-left text-sm">
		<thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
			<tr>
				<th class="px-4 py-3">Employer</th>
				<th class="px-4 py-3">Industry</th>
				<th class="px-4 py-3">Region</th>
				<th class="px-4 py-3">Expiry</th>
				<th class="px-4 py-3">Status</th>
				<th class="px-4 py-3">Organiser</th>
				<th class="px-4 py-3 text-right">Members</th>
				<th class="px-4 py-3">Last Updated</th>
				<th class="px-4 py-3 text-right">Actions</th>
			</tr>
		</thead>
		<tbody class="divide-y divide-slate-100">
			{#each agreements as a (a.id)}
				{@const badge = expiryBadge(a)}
				<tr class="hover:bg-slate-50">
					<td class="px-4 py-3 font-medium">{a.employer}</td>
					<td class="px-4 py-3 text-slate-600">{a.industry}</td>
					<td class="px-4 py-3 text-slate-600">{a.region}</td>
					<td class="px-4 py-3">
						<div class="flex items-center gap-2">
							<span>{new Date(a.expiry_date).toLocaleDateString()}</span>
							<span class="rounded-full px-2 py-0.5 text-xs font-medium {badge.cls}">{badge.text}</span>
						</div>
					</td>
					<td class="px-4 py-3 text-slate-600">{a.status}</td>
					<td class="px-4 py-3 text-slate-600">
						<div>{a.organiser_name}</div>
						<a class="text-xs text-blue-600 hover:underline" href="mailto:{a.organiser_email}">
							{a.organiser_email}
						</a>
					</td>
					<td class="px-4 py-3 text-right text-slate-600">{fmtMembers(a.estimated_members)}</td>
					<td class="px-4 py-3 text-slate-600">{new Date(a.last_updated).toLocaleDateString()}</td>
					<td class="px-4 py-3">
						<div class="flex justify-end gap-2">
							<button
								class="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-100"
								onclick={() => onEdit(a)}
							>
								Edit
							</button>
							<form
								method="POST"
								action="?/delete"
								use:enhance
								onsubmit={(e) => {
									if (!confirm(`Delete agreement for "${a.employer}"?`)) e.preventDefault();
								}}
							>
								<input type="hidden" name="id" value={a.id} />
								<button
									class="rounded-md border border-rose-200 px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
								>
									Delete
								</button>
							</form>
						</div>
					</td>
				</tr>
			{/each}
			{#if !agreements.length}
				<tr>
					<td colspan="8" class="px-4 py-10 text-center text-slate-400">
						No agreements match the current filters.
					</td>
				</tr>
			{/if}
		</tbody>
	</table>
</div>
