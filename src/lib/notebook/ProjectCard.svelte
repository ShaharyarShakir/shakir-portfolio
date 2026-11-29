<script lang="ts">
	import { layerLabel, type Entry } from './content';
	import Sketch from './Sketch.svelte';

	let { entry }: { entry: Entry } = $props();
	let flipped = $state(false);
</script>

<article class="card">
	<span class="mono">No. {entry.no} · {layerLabel(entry.layer)}</span>
	<h3>{entry.title}</h3>
	{#if flipped}
		<p class="muted">{entry.description}</p>
		<p>{#each entry.techs as tech}<span class="tag">{tech.label}</span>{/each}</p>
	{:else}
		<img src={entry.image} alt={entry.imageAlt} loading="lazy" />
		<Sketch nodes={entry.nodes} edges={entry.edges} />
		{#if !entry.confirmed}<span class="mono">draft sketch</span>{/if}
	{/if}
	<div class="row">
		<button class="btn" aria-pressed={flipped} onclick={() => (flipped = !flipped)}>{flipped ? 'show sketch' : 'flip'}</button>
		<a class="btn primary" href="/projects/{entry.slug}">case study →</a>
		{#if entry.github}<a class="mono" href={entry.github} target="_blank" rel="noopener">code ↗</a>{/if}
		{#if entry.href && entry.href !== entry.github}<a class="mono" href={entry.href} target="_blank" rel="noopener">live ↗</a>{/if}
	</div>
</article>

<style>
	article {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	img {
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		object-position: top;
		border: 1px solid var(--grid);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		margin-top: auto;
	}
</style>
