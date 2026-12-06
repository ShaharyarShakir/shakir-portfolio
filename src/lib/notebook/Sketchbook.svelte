<script lang="ts">
	import { contact } from '$lib/data/contact';
	import { layerLabel, type Entry } from './content';
	import Sketch from './Sketch.svelte';
	import SpiralRings from './SpiralRings.svelte';

	/** `single` is the phone version: one page at a time, rings down the left edge. */
	let { entries, single = false }: { entries: Entry[]; single?: boolean } = $props();

	/** Spread 0 shows entry 1. Turning leaf k shows entry k + 2; the last turn shows the end page. */
	let at = $state(0);
	const total = $derived(entries.length);
	const RINGS = $derived(single ? 19 : 20);
	/** A little taller than the pages, so the last ring is not cut off. */
	const RING_H = $derived(22 * 2 + 28 * (RINGS - 1) + 14);
	/** Turns available: one per spread, or one per page on a phone. */
	const last = $derived(single ? total * 2 : total);
	const entryAt = $derived(Math.min(total - 1, single ? Math.floor(at / 2) : at));

	const go = (to: number) => (at = Math.max(0, Math.min(last, to)));
	const heading = $derived(at < last ? `Entry ${entries[entryAt].no}, ${entries[entryAt].title}` : 'End of the book');

	let book: HTMLElement;

	/** Arrow keys turn the page while focus is inside the book or its controls. */
	function onkeydown(e: KeyboardEvent) {
		const focus = document.activeElement;
		if (!focus || !(book.contains(focus) || book.nextElementSibling?.contains(focus))) return;
		if (e.key === 'ArrowRight') go(at + 1);
		else if (e.key === 'ArrowLeft') go(at - 1);
	}
</script>

<svelte:window {onkeydown} />

{#snippet left(entry: Entry, page: number)}
	<div class="page l">
		<span class="mono">No. {entry.no} · {layerLabel(entry.layer)}</span>
		<img src={entry.image} alt={entry.imageAlt} loading="lazy" />
		<Sketch nodes={entry.nodes} edges={entry.edges} draw />
		{#if !entry.confirmed}<span class="mono">draft sketch</span>{/if}
		<span class="num mono">p. {page}</span>
	</div>
{/snippet}

{#snippet right(entry: Entry, page: number)}
	<div class="page r">
		<span class="mono">No. {entry.no}</span>
		<h3>{entry.title}</h3>
		<p class="muted">{entry.description}</p>
		<p>{#each entry.techs as tech}<span class="tag">{tech.label}</span>{/each}</p>
		<div class="row">
			<a class="btn primary" href="/projects/{entry.slug}">case study →</a>
			{#if entry.github}<a class="mono" href={entry.github} target="_blank" rel="noopener">code ↗</a>{/if}
			{#if entry.href && entry.href !== entry.github}<a class="mono" href={entry.href} target="_blank" rel="noopener">live ↗</a>{/if}
		</div>
		<span class="num mono">p. {page}</span>
	</div>
{/snippet}

{#snippet more(page: number)}
	<div class="page l">
		<span class="mono">next entry</span>
		<p class="hand">more to be added</p>
		<span class="num mono">p. {page}</span>
	</div>
{/snippet}

{#snippet endPage()}
	<div class="page r end">
		<span class="mono">end of the book</span>
		<p class="hand">that's every entry for now</p>
		<a class="btn" href={contact.github} target="_blank" rel="noopener">all my code on GitHub ↗</a>
	</div>
{/snippet}

<div class="book" class:single role="group" aria-roledescription="sketchbook" aria-label="Projects, one entry per page" bind:this={book}>
	{#if single}
		<div class="base right" inert={at < last}>{@render endPage()}</div>
		{#each { length: total * 2 } as _, j}
			{@const turned = j < at}
			<div class="leaf" class:turned style:z-index={turned ? j + 1 : total * 2 - j}>
				<div class="face front" inert={turned}>
					{#if j % 2 === 0}{@render left(entries[j / 2], j + 1)}{:else}{@render right(entries[(j - 1) / 2], j + 1)}{/if}
				</div>
			</div>
		{/each}
	{:else}
		<div class="base left" inert={at > 0}>{@render left(entries[0], 1)}</div>
		<div class="base right" inert={at < total}>{@render endPage()}</div>

		{#each entries as entry, k (entry.slug)}
			{@const turned = k < at}
			<div class="leaf" class:turned style:z-index={turned ? k + 1 : total - k}>
				<div class="face front" inert={turned}>{@render right(entry, k * 2 + 2)}</div>
				<div class="face back" inert={!turned}>
					{#if k + 1 < total}{@render left(entries[k + 1], k * 2 + 3)}{:else}{@render more(k * 2 + 3)}{/if}
				</div>
			</div>
		{/each}
	{/if}

	{#if single}
		<div class="rings single-rings"><SpiralRings count={RINGS} width={100} height={RING_H} x={17} /></div>
	{:else}
		<div class="spine" aria-hidden="true"></div>
		<div class="rings"><SpiralRings count={RINGS} width={120} height={RING_H} /></div>
	{/if}
</div>

<div class="controls">
	<button class="btn" onclick={() => go(at - 1)} disabled={at === 0} aria-label="Previous entry">{single ? '←' : '← previous'}</button>
	<span class="mono" aria-live="polite">{at < last ? `entry ${entryAt + 1} of ${total}` : 'the end'}<span class="sr">: {heading}</span></span>
	<button class="btn primary" onclick={() => go(at + 1)} disabled={at === last} aria-label="Next entry">{single ? '→' : 'next →'}</button>
</div>

<style>
	.book {
		--page-h: 576px; /* 20 rings, 28px apart */
		position: relative;
		height: var(--page-h);
		max-width: 1040px;
		margin: 40px auto 0;
		perspective: 2600px;
	}
	.base,
	.leaf {
		position: absolute;
		top: 0;
		width: calc(50% - 14px);
		height: 100%;
	}
	.base.left {
		left: 0;
	}
	.base.right,
	.leaf {
		left: calc(50% + 14px);
	}
	.leaf {
		/* Turn about the middle of the gutter, where the rings are. */
		transform-origin: -14px center;
		transform-style: preserve-3d;
		transition:
			transform 0.9s cubic-bezier(0.45, 0.05, 0.25, 1),
			z-index 0s 0.45s;
	}
	.leaf.turned {
		transform: rotateY(-180deg);
	}
	.face {
		position: absolute;
		inset: 0;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.back {
		transform: rotateY(180deg);
	}

	.page {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 12px;
		height: 100%;
		padding: 30px 30px 40px;
		overflow: hidden;
		background: var(--card);
		border: 1px solid var(--grid);
	}
	.page.l {
		padding-right: 40px;
		border-radius: 6px 0 0 6px;
		background-image: linear-gradient(to left, color-mix(in srgb, var(--ink) 7%, transparent), transparent 56px);
	}
	.page.r {
		padding-left: 40px;
		border-radius: 0 6px 6px 0;
		background-image: linear-gradient(to right, color-mix(in srgb, var(--ink) 7%, transparent), transparent 56px);
	}
	/* Punched holes where the rings pass through. */
	.page::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 26px;
		background: radial-gradient(circle at 13px 22px, color-mix(in srgb, var(--ink) 22%, var(--card)) 0 5px, var(--grid) 5px 6px, transparent 6px) 0 0 / 26px 28px repeat-y;
	}
	.l::before {
		right: -3px;
	}
	.r::before {
		left: -3px;
	}
	.num {
		position: absolute;
		bottom: 14px;
		inset-inline: auto 30px;
	}
	.l .num {
		left: 30px;
		inset-inline: 30px auto;
	}
	h3 {
		font-family: var(--serif, 'Fraunces', serif);
		font-size: clamp(26px, 3vw, 36px);
		line-height: 1.1;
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
	.hand {
		font-family: 'Reenie Beanie', cursive;
		font-size: 34px;
		color: var(--accent);
	}

	/* The rings sit over a visible gutter, so each loop shows whole. */
	.rings {
		position: absolute;
		z-index: 1000;
		top: 0;
		left: calc(50% - 60px);
	}
	.single-rings {
		left: -72px;
	}
	.spine {
		position: absolute;
		top: 0;
		bottom: 0;
		left: calc(50% - 14px);
		width: 28px;
		background: linear-gradient(to right, color-mix(in srgb, var(--ink) 30%, var(--paper)), color-mix(in srgb, var(--ink) 44%, var(--paper)) 50%, color-mix(in srgb, var(--ink) 30%, var(--paper)));
	}

	/* Phone: one page wide, spine on the left. */
	.single {
		--page-h: 548px; /* 19 rings */
		max-width: 460px;
		margin-inline: auto;
		width: calc(100% - 36px);
		left: 12px;
	}
	.single .base,
	.single .leaf {
		left: 0;
		width: 100%;
		transform-origin: left center;
	}
	.single .page::before {
		left: 6px;
	}
	.single .page.l,
	.single .page.r {
		padding: 28px 22px 40px 50px;
		border-radius: 0 6px 6px 0;
		background-image: linear-gradient(to right, color-mix(in srgb, var(--ink) 7%, transparent), transparent 56px);
	}
	.single .page.l::before {
		right: auto;
		left: 6px;
	}
	.single .l .num {
		left: auto;
		inset-inline: auto 22px;
	}
	.single .page {
		gap: 8px;
		overflow-y: auto;
	}
	.single img {
		aspect-ratio: 2 / 1;
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 20px;
		margin-top: 28px;
	}
	.controls .mono {
		white-space: nowrap;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	button:disabled {
		opacity: 0.4;
		cursor: default;
	}

	@media (prefers-reduced-motion: reduce) {
		.leaf {
			transition: none;
		}
	}
</style>
