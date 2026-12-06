<script lang="ts">
	import type { Component } from 'svelte';
	import { onMount } from 'svelte';
	import type { FigureDef } from '$lib/3d/figure/types';
	import type { Snippet } from 'svelte';
	import { introLeft } from './intro';
	import { figureStyle, loadFigureStyle, toggleFigureStyle } from './figureStyle.svelte';

	/** `cover` drops the card border and the long caption. `stamp` lands once the figure runs. */
	let {
		def,
		number,
		name,
		caption,
		label: description,
		fallback,
		cover = false,
		stamp = cover ? 'DEPLOYED' : '',
		keys = [],
		pinned = false,
		turn = 0,
		quick = false,
	}: {
		def: FigureDef;
		number: number;
		name: string;
		caption: string;
		/** What a screen reader is told the figure shows. */
		label: string;
		/** The flat drawing shown before 3D loads, and without WebGL. */
		fallback: Snippet;
		cover?: boolean;
		stamp?: string;
		/** The words printed in the figure, repeated as text where they are too small to read. */
		keys?: string[];
		/** The journey's one canvas, whose figure changes with the scroll. */
		pinned?: boolean;
		/** Extra sideways tilt, driven by the scroll. */
		turn?: number;
		/** Arrived at by scrolling the journey, so it sketches faster. */
		quick?: boolean;
	} = $props();

	let Stage = $state.raw<Component<Record<string, unknown>>>();
	let frame: HTMLElement;
	let visible = $state(false);
	let still = $state(false);
	let ready = $state(false);
	let noWebgl = $state(false);
	/** Known as soon as the page runs, so the buttons hold their space while the 3D comes and goes. */
	let webgl = $state(false);
	let phase = $state('');
	let part = $state<string | null>(null);
	let run = $state(0);
	let pointer = $state({ x: 0, y: 0 });
	let cursor = $state({ x: 0, y: 0 });

	const comic = $derived(figureStyle.comic);

	// The SVG sketch is what renders first, and what stays without WebGL.
	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const readMotion = () => (still = motion.matches);
		readMotion();
		loadFigureStyle();
		motion.addEventListener('change', readMotion);

		// Load behind the loading screen, but start drawing only once it has gone.
		const timer = setTimeout(
			() => (ready = true),
			motion.matches ? 0 : introLeft(),
		);

		let observer: IntersectionObserver | undefined;
		let far: IntersectionObserver | undefined;
		if (document.createElement('canvas').getContext('webgl2')) {
			webgl = true;
			let loading = false;
			observer = new IntersectionObserver(
				([entry]) => {
					visible = entry.isIntersecting;
					if (visible && !loading) {
						loading = true;
						import('$lib/3d/figure/FigureStage.svelte').then(
							// It may have been scrolled far away again while loading.
							(module) => loading && (Stage = module.default as unknown as Component<Record<string, unknown>>),
							() => (loading = false),
						);
					}
				},
				{ threshold: 0.2 },
			);
			observer.observe(frame);
			// Phones allow only a few live WebGL canvases, so a figure left far behind gives up its own.
			far = new IntersectionObserver(
				([entry]) => {
					if (entry.isIntersecting) return;
					loading = false;
					Stage = undefined;
					phase = '';
					part = null;
				},
				{ rootMargin: '100% 0px' },
			);
			far.observe(frame);
		} else noWebgl = true;

		return () => {
			clearTimeout(timer);
			observer?.disconnect();
			far?.disconnect();
			motion.removeEventListener('change', readMotion);
		};
	});

	// A hover label belongs to the figure it was read from.
	$effect(() => {
		void def;
		part = null;
	});

	function move(event: PointerEvent) {
		const box = frame.getBoundingClientRect();
		cursor = { x: event.clientX - box.left, y: event.clientY - box.top };
		pointer = { x: cursor.x / box.width - 0.5, y: cursor.y / box.height - 0.5 };
	}

	function leave() {
		pointer = { x: 0, y: 0 };
		part = null;
	}
</script>

<figure id={cover || pinned ? undefined : `fig-${number}`} class:cover class:comic>
	<div
		class="plate"
		bind:this={frame}
		onpointermove={move}
		onpointerleave={leave}
		role="img"
		aria-label="Fig. {number}: {description}"
	>
		{#if Stage}
			<Stage figure={def} visible={visible && ready} {still} pointer={{ x: pointer.x + turn, y: pointer.y }} {run} {comic} {quick} onphase={(p: string) => (phase = p)} onpart={(p: string | null) => (part = p)} />
		{:else}
			<div class="fallback">{@render fallback()}</div>
		{/if}
		{#if part}
			<span class="hand note" style="left:{cursor.x}px; top:{cursor.y}px">{part}</span>
		{/if}
	</div>
	{#if stamp && (noWebgl || phase.startsWith('running'))}
		<span class="stamp landed">{stamp}</span>
	{/if}
	<figcaption>
		<div>
			<span class="hand">fig. {number} — {name}</span>
			{#if !cover}<p class="muted">{caption}</p>{/if}
			{#each keys as key}<p class="mono keys">{key}</p>{/each}
		</div>
		{#if webgl}
			{#if !cover}<span class="mono phase" aria-hidden="true">{phase}</span>{/if}
			{#if !still}<button class="btn" onclick={() => run++}>sketch again</button>{/if}
			<button class="btn" onclick={toggleFigureStyle}>{comic ? 'simple pencil style' : 'comic style'}</button>
		{/if}
	</figcaption>
</figure>

<style>
	figure {
		position: relative;
		margin-top: 28px;
		min-width: 0;
	}
	figure.cover {
		margin-top: 0;
	}
	.cover .plate {
		border: 0;
	}
	.landed {
		position: absolute;
		right: 0;
		top: 8px;
		pointer-events: none;
	}
	.plate {
		position: relative;
		height: clamp(240px, min(62svh, 80vw), 600px);
		border: 1px solid var(--grid);
		touch-action: pan-y;
	}
	.fallback {
		height: 100%;
		display: grid;
		place-items: center;
		padding: 16px;
	}
	.fallback :global(svg) {
		max-height: 100%;
		max-width: 520px;
	}
	.note {
		position: absolute;
		transform: translate(-50%, -130%) rotate(-3deg);
		white-space: nowrap;
		pointer-events: none;
		background: var(--paper);
		padding: 0 6px;
	}
	figcaption {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
		margin-top: 8px;
	}
	figcaption > div {
		margin-right: auto;
	}
	/* Printed dots behind the figure, fading out towards the edges. */
	.comic .plate::before {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(var(--accent) 1.4px, transparent 2px) 0 0 / 11px 11px;
		mask-image: radial-gradient(closest-side at 72% 30%, #000, transparent);
		opacity: 0.45;
	}
	/* Labels become caption boxes. */
	.comic .note {
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 500;
		text-transform: uppercase;
		color: var(--sticky-ink);
		background: var(--sticky);
		border: 2px solid var(--ink);
		box-shadow: 3px 3px 0 var(--ink);
		padding: 4px 10px;
	}
	.keys {
		display: none;
		font-size: 12px;
	}
	@media (max-width: 760px) {
		.keys {
			display: block;
		}
	}
	.phase {
		color: var(--graphite);
		font-size: 13px;
	}
</style>
