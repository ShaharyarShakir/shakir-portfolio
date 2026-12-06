<script lang="ts">
	import { contact } from '$lib/data/contact';
	import { layerLabel, type Entry } from './content';
	import Sketch from './Sketch.svelte';

	let { entries }: { entries: Entry[] } = $props();

	/** Spread 0 shows entry 1. Turning leaf k shows entry k + 2; the last turn shows the end page. */
	let at = $state(0);
	const total = $derived(entries.length);
	const RINGS = 17;

	const go = (to: number) => (at = Math.max(0, Math.min(total, to)));
	const heading = $derived(at < total ? `Entry ${entries[at].no}, ${entries[at].title}` : 'End of the book');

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

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="book" role="group" aria-roledescription="sketchbook" aria-label="Projects, one entry per page" {onkeydown}>
	<div class="base left" inert={at > 0}>{@render left(entries[0], 1)}</div>
	<div class="base right" inert={at < total}>
		<div class="page r end">
			<span class="mono">end of the book</span>
			<p class="hand">that's every entry for now</p>
			<a class="btn" href={contact.github} target="_blank" rel="noopener">all my code on GitHub ↗</a>
		</div>
	</div>

	{#each entries as entry, k (entry.slug)}
		{@const turned = k < at}
		<div class="leaf" class:turned style:z-index={turned ? k + 1 : total - k}>
			<div class="face front" inert={turned}>{@render right(entry, k * 2 + 2)}</div>
			<div class="face back" inert={!turned}>
				{#if k + 1 < total}{@render left(entries[k + 1], k * 2 + 3)}{:else}{@render more(k * 2 + 3)}{/if}
			</div>
		</div>
	{/each}

	<div class="rings" aria-hidden="true">{#each { length: RINGS } as _}<i></i>{/each}</div>
</div>

<div class="controls">
	<button class="btn" onclick={() => go(at - 1)} disabled={at === 0} aria-label="Previous entry">← previous</button>
	<span class="mono" aria-live="polite">{at < total ? `entry ${at + 1} of ${total}` : 'the end'}<span class="sr">: {heading}</span></span>
	<button class="btn primary" onclick={() => go(at + 1)} disabled={at === total} aria-label="Next entry">next →</button>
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
		box-shadow: 0 8px 16px -14px color-mix(in srgb, var(--ink) 60%, transparent);
	}
	.page.l {
		padding-right: 52px;
		border-radius: 6px 0 0 6px;
		background-image: linear-gradient(to left, color-mix(in srgb, var(--ink) 12%, transparent), transparent 70px);
	}
	.page.r {
		padding-left: 52px;
		border-radius: 0 6px 6px 0;
		background-image: linear-gradient(to right, color-mix(in srgb, var(--ink) 12%, transparent), transparent 70px);
	}
	/* Punched holes where the rings pass through. */
	.page::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 26px;
		background: radial-gradient(circle at 13px 29px, var(--paper) 0 5px, var(--grid) 5px 6px, transparent 6px) 0 0 / 26px 36px repeat-y;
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

	/* The spiral: one ring per hole, over every page. */
	.rings {
		position: absolute;
		z-index: 1000;
		top: 0;
		bottom: 0;
		left: calc(50% - 26px);
		width: 52px;
		display: flex;
		flex-direction: column;
		gap: 22px;
		padding-top: 22px;
		pointer-events: none;
	}
	.rings i {
		flex: none;
		height: 14px;
		border: 3px solid var(--graphite);
		border-radius: 999px;
		background: linear-gradient(to bottom, color-mix(in srgb, var(--paper) 40%, transparent), transparent);
		box-shadow: 0 2px 3px color-mix(in srgb, var(--ink) 35%, transparent);
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 20px;
		margin-top: 28px;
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
