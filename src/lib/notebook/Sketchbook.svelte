<script lang="ts">
	import { contact } from '$lib/data/contact';
	import { layerLabel, type Entry } from './content';
	import Sketch from './Sketch.svelte';

	/** `single` is the phone version: one page at a time, rings down the left edge. */
	let { entries, single = false }: { entries: Entry[]; single?: boolean } = $props();

	/** Spread 0 shows entry 1. Turning leaf k shows entry k + 2; the last turn shows the end page. */
	let at = $state(0);
	const total = $derived(entries.length);
	const RINGS = $derived(single ? 15 : 17);
	/** Turns available: one per spread, or one per page on a phone. */
	const last = $derived(single ? total * 2 : total);
	const entryAt = $derived(Math.min(total - 1, single ? Math.floor(at / 2) : at));

	const go = (to: number) => (at = Math.max(0, Math.min(last, to)));
	const heading = $derived(at < last ? `Entry ${entries[entryAt].no}, ${entries[entryAt].title}` : 'End of the book');

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowRight') go(at + 1);
		else if (e.key === 'ArrowLeft') go(at - 1);
	}
</script>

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

<div class="book" class:single role="group" aria-roledescription="sketchbook" aria-label="Projects, one entry per page" {onkeydown}>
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

	<div class="rings" aria-hidden="true">
		{#each { length: RINGS } as _}
			<svg viewBox="0 0 52 36" width="52" height="36">
				<path class="shade" d="M7 29 C 8 8, 44 8, 45 29" />
				<path class="wire" d="M7 29 C 8 8, 44 8, 45 29" />
				<path class="sheen" d="M9 27 C 11 11, 41 11, 43 27" />
				<path class="glint" d="M15 17 C 21 12.5, 31 12.5, 37 17" />
				<circle cx="7" cy="29" r="3.4" />
				<circle cx="45" cy="29" r="3.4" />
			</svg>
		{/each}
	</div>
</div>

<div class="controls">
	<button class="btn" onclick={() => go(at - 1)} disabled={at === 0} aria-label="Previous entry">{single ? '←' : '← previous'}</button>
	<span class="mono" aria-live="polite">{at < last ? `entry ${entryAt + 1} of ${total}` : 'the end'}<span class="sr">: {heading}</span></span>
	<button class="btn primary" onclick={() => go(at + 1)} disabled={at === last} aria-label="Next entry">{single ? '→' : 'next →'}</button>
</div>

<style>
	.book {
		--page-h: 612px; /* 17 rings, 36px apart */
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
		width: 50%;
		height: 100%;
	}
	.base.left {
		left: 0;
	}
	.base.right,
	.leaf {
		left: 50%;
	}
	.leaf {
		transform-origin: left center;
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
		padding-right: 52px;
		border-radius: 6px 0 0 6px;
		background-image: linear-gradient(to left, color-mix(in srgb, var(--ink) 7%, transparent), transparent 56px);
	}
	.page.r {
		padding-left: 52px;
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
		background: radial-gradient(circle at 13px 29px, color-mix(in srgb, var(--ink) 22%, var(--card)) 0 5px, var(--grid) 5px 6px, transparent 6px) 0 0 / 26px 36px repeat-y;
	}
	.l::before {
		right: 6px;
	}
	.r::before {
		left: 6px;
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

	/* The spiral: one wire coil per hole pair, arching over the gutter into the holes. */
	.rings {
		position: absolute;
		z-index: 1000;
		top: 0;
		bottom: 0;
		left: calc(50% - 26px);
		width: 52px;
		pointer-events: none;
	}
	.rings svg {
		display: block;
		overflow: visible;
	}
	.rings path {
		fill: none;
		stroke-linecap: round;
	}
	.shade {
		stroke: var(--ink);
		stroke-width: 5;
		opacity: 0.22;
		transform: translateY(3px);
	}
	.wire {
		stroke: var(--graphite);
		stroke-width: 4.8;
	}
	.sheen {
		stroke: color-mix(in srgb, var(--graphite) 45%, var(--paper));
		stroke-width: 2.4;
	}
	.glint {
		stroke: var(--paper);
		stroke-width: 0.9;
		opacity: 0.85;
	}
	.rings circle {
		fill: var(--ink);
		opacity: 0.55;
	}

	/* Phone: one page wide, spine on the left. */
	.single {
		--page-h: 540px; /* 15 rings */
		max-width: 460px;
		margin-inline: auto;
		width: calc(100% - 36px);
		left: 12px;
		overflow-x: clip;
	}
	.single .base,
	.single .leaf {
		left: 0;
		width: 100%;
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
	.single .rings {
		left: -26px;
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
