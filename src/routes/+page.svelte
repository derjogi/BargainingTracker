<script lang="ts">
	import { isExpiringSoon, type Agreement, type AgreementInput } from '$lib/agreement';
	import AgreementFormModal from '$lib/components/AgreementFormModal.svelte';
	import AgreementsTable from '$lib/components/AgreementsTable.svelte';
	import ExpiringSoonCard from '$lib/components/ExpiringSoonCard.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const expiringSoon = $derived(data.agreements.filter((a) => isExpiringSoon(a.expiry_date)));

	const EMPTY: AgreementInput = {
		employer: '',
		industry: '',
		region: '',
		expiry_date: '',
		status: 'Active',
		organiser_name: '',
		organiser_email: '',
		estimated_members: null,
		notes: '',
		last_updated: ''
	};

	let modalOpen = $state(false);
	let modalMode = $state<'create' | 'edit'>('create');
	let editingId = $state<number | null>(null);
	let modalInitial = $state<AgreementInput>({ ...EMPTY });

	function openCreate() {
		modalMode = 'create';
		editingId = null;
		modalInitial = { ...EMPTY };
		modalOpen = true;
	}

	function openEdit(a: Agreement) {
		modalMode = 'edit';
		editingId = a.id;
		modalInitial = {
			employer: a.employer,
			industry: a.industry,
			region: a.region,
			expiry_date: a.expiry_date,
			status: a.status,
			organiser_name: a.organiser_name,
			organiser_email: a.organiser_email,
			estimated_members: a.estimated_members,
			notes: a.notes,
			last_updated: a.last_updated
		};
		modalOpen = true;
	}
</script>

<FilterBar filters={data.filters} options={data.options} onAdd={openCreate} />

{#if expiringSoon.length > 0}
	<ExpiringSoonCard items={expiringSoon} />
{/if}

<AgreementsTable agreements={data.agreements} onEdit={openEdit} />

{#if modalOpen}
	<AgreementFormModal
		mode={modalMode}
		{editingId}
		initial={modalInitial}
		onClose={() => (modalOpen = false)}
	/>
{/if}
