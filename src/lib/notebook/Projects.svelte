<script lang="ts">
	import { stack } from '$lib/data/stack';
	import { entries, layerLabel } from './content';
	import ProjectCard from './ProjectCard.svelte';
	import Sketchbook from './Sketchbook.svelte';

	const PAGE = 6;
	let filter = $state('all');
	let limit = $state(PAGE);
	const layers = stack.filter((l) => entries.some((e) => e.layer === l.id || e.also.includes(l.id)));
	const shown = $derived(entries.filter((e) => filter === 'all' || e.layer === filter || e.also.some((l) => l === filter)));

	function show(next: string) {
		filter = next;
		limit = PAGE;
	}
</script>

<div class="filters" role="group" aria-label="Filter projects by layer">
	<button class="btn" aria-pressed={filter === 'all'} onclick={() => show('all')}>all</button>
	{#each layers as l}
		<button class="btn" aria-pressed={filter === l.id} onclick={() => show(l.id)}>{layerLabel(l.id)}</button>
	{/each}
</div>
{#key filter}
	{#if shown.length}<div class="book-only"><Sketchbook entries={shown} /></div>{/if}
{/key}
<div class="grid-cards cards-only">
	{#each shown as entry, i (entry.slug)}
		<div class="slot" class:later={i >= limit}><ProjectCard {entry} /></div>
	{/each}
</div>
{#if limit < shown.length}
	<p class="more cards-only">
		<button class="btn primary" onclick={() => (limit += PAGE)}>load more ↓</button>
		<span class="mono" aria-live="polite">showing {limit} of {shown.length}</span>
	</p>
{/if}

<svelte:head>
	<noscript><style>.grid-cards > .later { display: contents !important; }</style></noscript>
</svelte:head>

<style>
	/* The sketchbook needs two pages side by side; narrow screens keep the card grid. */
	@media (max-width: 859px) {
		.book-only {
			display: none;
		}
	}
	@media (min-width: 860px) {
		.cards-only {
			display: none !important;
		}
	}
	.slot {
		display: contents;
	}
	.later {
		display: none;
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 14px;
		margin-top: 32px;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 24px;
	}
</style>
