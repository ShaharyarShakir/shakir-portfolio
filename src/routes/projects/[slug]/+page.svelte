<script lang="ts">
	import { SITE_URL } from '$lib/data/contact';
	import { layerLabel } from '$lib/notebook/content';
	import Sketch from '$lib/notebook/Sketch.svelte';
	import SEO from '../../../components/SEO.svelte';

	let { data } = $props();
	const p = $derived(data.project);
</script>

<SEO title={p.title} description={p.description} canonicalUrl="{SITE_URL}/projects/{p.slug}" />

<article class="wrap section">
	<a class="mono" href="/projects">← all projects</a>
	<p class="mono mt-6">No. {p.no} · {layerLabel(p.layer)}</p>
	<h2>{p.title}</h2>
	<p class="muted mt-3 max-w-2xl">{p.description}</p>
	<p class="mt-4">{#each p.techs as tech}<span class="tag">{tech.label}</span>{/each}</p>
	<p class="mt-2 flex flex-wrap gap-3">
		{#if p.github}<a class="btn" href={p.github} target="_blank" rel="noopener">code ↗</a>{/if}
		{#if p.href && p.href !== p.github}<a class="btn" href={p.href} target="_blank" rel="noopener">live ↗</a>{/if}
	</p>
	<img class="shot" src={p.image} alt={p.imageAlt} />
	<h3 class="mt-10">Architecture</h3>
	{#if !p.confirmed}<p class="mono">draft drawn from the project description, not yet confirmed</p>{/if}
	<div class="card mt-3"><Sketch nodes={p.nodes} edges={p.edges} /></div>
	{#each ['The problem', 'How I built it', 'What I learned'] as heading}
		<h3 class="mt-8">{heading}</h3>
		<p class="mt-2"><span class="pending">to be written</span></p>
	{/each}
	<p class="mt-10"><a class="btn primary" href="/projects/{data.next.slug}">next: {data.next.title} →</a></p>
</article>

<style>
	.shot {
		width: 100%;
		max-width: 900px;
		margin-top: 28px;
		border: 1px solid var(--grid);
	}
</style>
