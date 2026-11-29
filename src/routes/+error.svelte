<script lang="ts">
	import { page } from '$app/state';
	import { entries } from '$lib/notebook/content';
	import { getAllPosts } from '$lib/utils/blog';

	const routes = ['/', '/projects', '/notes', '/status', ...entries.map((e) => `/projects/${e.slug}`), ...getAllPosts().map((p) => `/notes/${p.slug}`)];

	function distance(a: string, b: string) {
		let row = Array.from({ length: b.length + 1 }, (_, i) => i);
		for (let i = 1; i <= a.length; i++) {
			const next = [i];
			for (let j = 1; j <= b.length; j++)
				next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
			row = next;
		}
		return row[b.length];
	}

	const path = $derived(page.url.pathname.replace(/\/+$/, '') || '/');
	const closest = $derived.by(() => {
		const best = routes.map((r) => ({ r, d: distance(path.toLowerCase(), r) })).sort((a, b) => a.d - b.d)[0];
		return best.d <= Math.max(3, Math.floor(path.length / 3)) ? best.r : null;
	});
	let uncrumpled = $state(false);
</script>

<svelte:head>
	<title>{page.status} · Shaharyar Shakir</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="wrap section">
	<span class="mono">ENTRY {page.status} · MISSING</span>
	<h1>{page.status}</h1>
	{#if page.status === 404}
		<h3>Someone tore this page out of the notebook.</h3>
		<p class="mono mt-2">no entry at {path}</p>
		<p class="hand mt-4">
			{#if closest}did you mean <a href={closest}>{closest}</a>? →{:else}try the <a href="/">table of contents</a> →{/if}
		</p>
		<button class="btn mt-4" aria-expanded={uncrumpled} onclick={() => (uncrumpled = !uncrumpled)}>paper ball</button>
		{#if uncrumpled}<p class="hand mt-3">TODO: write this page — shaharyar</p>{/if}
	{:else}
		<h3>{page.error?.message}</h3>
	{/if}
	<p class="mt-8 flex flex-wrap gap-3">
		<a class="btn primary" href="/">back to entry 001 →</a>
		<a class="btn" href="/#scratchpad">open scratchpad</a>
	</p>
</section>

<style>
	h1 {
		font-size: clamp(110px, 24vw, 260px);
		line-height: 1;
	}
</style>
