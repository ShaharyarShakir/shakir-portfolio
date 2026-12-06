<script lang="ts">
	import type { Component } from 'svelte';
	import { onMount } from 'svelte';
	import github from '$lib/data/github.json';
	import GitHubPanels from './GitHubPanels.svelte';
	import Heading from './Heading.svelte';
	import { figureStyle, loadFigureStyle, toggleFigureStyle } from './figureStyle.svelte';

	const calendar = github.contributions;
	const weeks = calendar?.weeks ?? [];
	const counts = weeks.flat();
	const start = calendar ? Date.parse(`${calendar.start}T12:00:00Z`) : 0;
	const peak = Math.max(0, ...counts);
	const busiest = counts.indexOf(peak);
	const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / peak) * 4)));

	const dayOf = (index: number) =>
		new Date(start + index * 86_400_000).toLocaleDateString('en-GB', {
			weekday: 'short',
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC',
		});
	const plural = (n: number) => `${n.toLocaleString('en-GB')} ${n === 1 ? 'contribution' : 'contributions'}`;

	const stats = calendar
		? [
				['contributions', calendar.total.toLocaleString('en-GB')],
				['longest streak', `${calendar.longestStreak} days`],
				['current streak', `${calendar.currentStreak} days`],
				['busiest day', `${peak} commits`],
			]
		: [];

	let selected = $state(-1);
	let Stage = $state.raw<Component<Record<string, unknown>>>();
	let frame = $state<HTMLElement>();
	let visible = $state(false);
	let still = $state(false);
	let webgl = $state(false);
	let run = $state(0);
	let pointer = $state({ x: 0, y: 0 });
	const comic = $derived(figureStyle.comic);

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const readMotion = () => (still = motion.matches);
		readMotion();
		motion.addEventListener('change', readMotion);
		loadFigureStyle();

		// Without WebGL the flat grid stays.
		let observer: IntersectionObserver | undefined;
		if (calendar && document.createElement('canvas').getContext('webgl2')) {
			webgl = true;
			let loading = false;
			observer = new IntersectionObserver(
				([entry]) => {
					visible = entry.isIntersecting;
					if (visible && !loading) {
						loading = true;
						import('$lib/3d/city/CityStage.svelte').then(
							(module) => (Stage = module.default as unknown as Component<Record<string, unknown>>),
							() => (loading = false),
						);
					}
				},
				{ threshold: 0.2 },
			);
			observer.observe(frame!);
		}
		return () => {
			observer?.disconnect();
			motion.removeEventListener('change', readMotion);
		};
	});

	function move(event: PointerEvent) {
		if (event.pointerType !== 'mouse') return;
		const box = frame!.getBoundingClientRect();
		pointer = { x: (event.clientX - box.left) / box.width - 0.5, y: (event.clientY - box.top) / box.height - 0.5 };
	}

	// Arrow keys walk the city: left and right by week, up and down by day.
	function key(event: KeyboardEvent) {
		const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key];
		if (!step) return;
		event.preventDefault();
		selected = Math.min(counts.length - 1, Math.max(0, (selected < 0 ? busiest : selected) + step));
	}
</script>

<section id="opensource" class="wrap section">
	<Heading id="opensource" note="every building will be a day" />
	{#if calendar}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			class="city"
			class:live={Stage}
			bind:this={frame}
			onpointermove={move}
			onpointerleave={() => (pointer = { x: 0, y: 0 })}
			onkeydown={key}
			tabindex="0"
			role="group"
			aria-label="Daily GitHub contributions over the past year. Use the arrow keys to move between days."
		>
			{#if Stage}
				<div class="canvas" aria-hidden="true">
					<Stage {weeks} {selected} {visible} {still} {comic} {pointer} {run} onselect={(i: number) => (selected = i)} />
				</div>
			{/if}
			<!-- Readable before the city loads, and the whole picture without WebGL. -->
			<div class="lots" aria-hidden="true">
				{#each counts as n, i}<i class="l{level(n)}" class:busiest={i === busiest}></i>{/each}
			</div>
		</div>
		{#if webgl}
			<div class="controls">
				{#if !still}<button class="btn" onclick={() => (run++, (selected = -1))}>rebuild city</button>{/if}
				<button class="btn" onclick={toggleFigureStyle}>{comic ? 'simple pencil style' : 'comic style'}</button>
			</div>
		{/if}
		<div class="tip" aria-live="polite">
			{#if selected >= 0}
				<span class="mono">{dayOf(selected)}</span>
				<strong>{plural(counts[selected])}</strong>
			{:else}
				<span class="mono">hover, tap or use the arrow keys to read a day</span>
			{/if}
		</div>
		<dl class="stats">
			{#each stats as [label, value]}
				<div><dt class="mono">{label}</dt><dd>{value}</dd></div>
			{/each}
		</dl>
		<p class="mono range">{dayOf(0)} to {dayOf(counts.length - 1)}</p>
	{:else}
		<p><span class="pending">contributions and streaks to be added</span></p>
	{/if}
	<GitHubPanels />
</section>

<style>
	.city {
		position: relative;
		height: clamp(240px, 34vh, 340px);
		margin-top: 28px;
		touch-action: pan-y;
	}
	.canvas {
		position: absolute;
		inset: 0;
	}
	.canvas :global(canvas) {
		display: block;
	}
	.lots {
		display: grid;
		grid-template-rows: repeat(7, 1fr);
		grid-auto-flow: column;
		gap: 3px;
		height: 100%;
		overflow: hidden;
		align-content: center;
		grid-auto-columns: minmax(6px, 1fr);
		transition: opacity 0.4s;
	}
	.city.live .lots {
		opacity: 0;
		pointer-events: none;
	}
	.lots i {
		display: block;
		aspect-ratio: 1;
		border: 1px solid var(--graphite);
		opacity: 0.35;
	}
	.lots i.l1 {
		background: color-mix(in srgb, var(--accent) 25%, transparent);
		opacity: 0.7;
	}
	.lots i.l2 {
		background: color-mix(in srgb, var(--accent) 45%, transparent);
		opacity: 0.8;
	}
	.lots i.l3 {
		background: color-mix(in srgb, var(--accent) 70%, transparent);
		opacity: 0.9;
	}
	.lots i.l4 {
		background: var(--accent);
		opacity: 1;
	}
	.lots i.busiest {
		outline: 2px solid var(--ink);
	}
	.city:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 12px;
	}
	.tip {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 14px;
		min-height: 58px;
		margin-top: 12px;
		padding: 12px 0;
		border-top: 1px dashed var(--grid);
	}
	.tip strong {
		font-family: var(--serif, 'Fraunces', serif);
		font-size: 26px;
		font-weight: 500;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 14px;
		margin-top: 8px;
	}
	.stats div {
		background: var(--card);
		border: 1px solid var(--grid);
		border-radius: 4px;
		padding: 14px 16px;
	}
	.stats dd {
		margin-top: 4px;
		font-family: var(--serif, 'Fraunces', serif);
		font-size: 30px;
		font-weight: 500;
	}
	.range {
		margin: 10px 0 24px;
	}
</style>
