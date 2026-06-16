<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>E tū Agreement Tracker</title>
</svelte:head>

<div class="min-h-screen bg-slate-50 text-slate-900">
	<header class="border-b border-slate-200 bg-white">
		<div class="mx-auto flex max-w-7xl items-center gap-3 px-6 py-4">
			<span class="text-xl font-semibold tracking-tight">E tū</span>
			<span class="text-sm text-slate-500">Collective Employment Agreements</span>
		</div>
	</header>
	<main class="mx-auto max-w-7xl px-6 py-8">
		{@render children()}
	</main>
</div>
