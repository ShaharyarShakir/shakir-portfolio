<script lang="ts">
	import { stack } from '$lib/data/stack';
	import { entries, layerLabel } from './content';
	import ProjectCard from './ProjectCard.svelte';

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
<div class="grid-cards">
	{#each shown as entry (entry.slug)}
		<ProjectCard {entry} />
	{/each}
</div>

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 24px;
	}
</style>
