<script lang="ts">
	import { stack } from '$lib/data/stack';
	import { entries, layerLabel } from './content';
	import ProjectCard from './ProjectCard.svelte';
	import ProjectSheets from './ProjectSheets.svelte';

	let filter = $state('all');
	const layers = stack.filter((l) => entries.some((e) => e.layer === l.id || e.also.includes(l.id)));
	const shown = $derived(entries.filter((e) => filter === 'all' || e.layer === filter || e.also.some((l) => l === filter)));
</script>

<div class="filters" role="group" aria-label="Filter projects by layer">
	<button class="btn" aria-pressed={filter === 'all'} onclick={() => (filter = 'all')}>all</button>
	{#each layers as l}
		<button class="btn" aria-pressed={filter === l.id} onclick={() => (filter = l.id)}>{layerLabel(l.id)}</button>
	{/each}
</div>
{#key filter}
	{#if shown.length}
		<div class="sheets-only"><ProjectSheets entries={shown} /></div>
	{/if}
{/key}
<div class="grid-cards cards-only">
	{#each shown as entry (entry.slug)}
		<ProjectCard {entry} />
	{/each}
</div>

<svelte:head>
	<noscript><style>.cards-only { display: grid !important; } .sheets-only { display: none !important; }</style></noscript>
</svelte:head>

<style>
	/* The card grid is for readers without JavaScript. */
	.cards-only {
		display: none !important;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 24px;
	}
</style>
