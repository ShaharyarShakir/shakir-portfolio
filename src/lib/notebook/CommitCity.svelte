<script lang="ts">
	import type { Component } from 'svelte';
	import { onMount } from 'svelte';
	import GitHubPanels from './GitHubPanels.svelte';
	import Heading from './Heading.svelte';
	import { github, watchGitHub } from './github.svelte';
	import { figureStyle, loadFigureStyle, toggleFigureStyle } from './figureStyle.svelte';

	const calendar = $derived(github.data.contributions);
	const weeks = $derived(calendar?.weeks ?? []);
	const counts = $derived(weeks.flat());
	const start = $derived(calendar ? Date.parse(`${calendar.start}T12:00:00Z`) : 0);
	const peak = $derived(Math.max(0, ...counts));
	const busiest = $derived(counts.indexOf(peak));
	/** Changes only when a building would, so the city is rebuilt for new commits and not for every refresh. */
	const shape = $derived(`${start}:${counts.join()}`);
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

	const stats = $derived(
		calendar
			? [
					['contributions', calendar.total.toLocaleString('en-GB')],
					...(calendar.currentStreak === calendar.longestStreak
						? [['streak', `${calendar.longestStreak} days, unbroken`]]
						: [
								['longest streak', `${calendar.longestStreak} days`],
								['current streak', `${calendar.currentStreak} days`],
							]),
					['busiest day', `${peak} commits`],
				]
			: [],
	);

	// A phone shows one quarter at a time, so the buildings are big enough to read and tap.
	const SPAN = 13;
	let narrow = $state(false);
	const pages = $derived(Math.max(1, Math.ceil(weeks.length / SPAN)));
	let page = $state(Infinity);
	const current = $derived(Math.min(page, pages - 1));
	/** The first week shown; the newest quarter ends on today. */
	const first = $derived(narrow ? Math.max(0, weeks.length - SPAN * (pages - current)) : 0);
	const shown = $derived(narrow ? weeks.slice(first, first + SPAN) : weeks);
	/** Flat index of the first day shown. */
	const offset = $derived(weeks.slice(0, first).flat().length);
	const length = $derived(shown.flat().length);
	const month = (index: number) =>
		new Date(start + index * 86_400_000).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
	const quarter = $derived(`${month(offset)} – ${month(offset + length - 1)}`);

	/** Moves to the quarter holding a day, so arrow keys can walk the whole year. */
	function follow(index: number) {
		if (!narrow) return;
		let week = 0;
		for (let seen = 0; week < weeks.length && seen + weeks[week].length <= index; week++) seen += weeks[week].length;
		page = pages - 1 - Math.floor((weeks.length - 1 - week) / SPAN);
	}

	function turn(by: number) {
		page = Math.min(pages - 1, Math.max(0, current + by));
		pinned = false;
		selected = -1;
	}

	let selected = $state(-1);
	/** A clicked day stays picked, with a note on its building, until let go. */
	let pinned = $state(false);
	let note = $state<{ x: number; y: number } | null>(null);
	let Stage = $state.raw<Component<Record<string, unknown>>>();
	let frame = $state<HTMLElement>();
	let visible = $state(false);
	let still = $state(false);
	let webgl = $state(false);
	let run = $state(0);
	let pointer = $state({ x: 0, y: 0 });
	const comic = $derived(figureStyle.comic);

	// A day's place in the grid moves as weeks roll over, so new data lets go of the pick.
	$effect(() => {
		void shape;
		selected = -1;
		pinned = false;
		note = null;
	});

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const readMotion = () => (still = motion.matches);
		readMotion();
		motion.addEventListener('change', readMotion);
		const phone = matchMedia('(max-width: 600px)');
		const readWidth = () => (narrow = phone.matches);
		readWidth();
		phone.addEventListener('change', readWidth);
		loadFigureStyle();
		const stopWatching = watchGitHub();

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
			stopWatching();
			observer?.disconnect();
			motion.removeEventListener('change', readMotion);
			phone.removeEventListener('change', readWidth);
		};
	});

	function move(event: PointerEvent) {
		if (event.pointerType !== 'mouse') return;
		const box = frame!.getBoundingClientRect();
		pointer = { x: (event.clientX - box.left) / box.width - 0.5, y: (event.clientY - box.top) / box.height - 0.5 };
	}

	function pick(index: number) {
		pinned = !(pinned && selected === index);
		selected = index;
	}

	// Arrow keys walk the city: left and right by week, up and down by day.
	// Enter pins the day, Escape lets it go.
	function key(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			pick(selected < 0 ? busiest : selected);
			return;
		}
		if (event.key === 'Escape' && pinned) {
			pinned = false;
			return;
		}
		const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key];
		if (!step) return;
		event.preventDefault();
		selected = Math.min(counts.length - 1, Math.max(0, (selected < 0 ? busiest : selected) + step));
		follow(selected);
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
			aria-label="Daily GitHub contributions over the past year. Use the arrow keys to move between days, and Enter to pick one."
		>
			{#if Stage}
				<div class="canvas" aria-hidden="true">
					{#key `${shape}:${first}:${shown.length}`}
					<Stage
						weeks={shown}
						selected={selected >= offset && selected < offset + length ? selected - offset : -1}
						{pinned}
						{visible}
						{still}
						{comic}
						{pointer}
						{run}
						onselect={(i: number) => (selected = offset + i)}
						onpick={(i: number) => pick(offset + i)}
						onmiss={() => (pinned = false)}
						onnote={(at: { x: number; y: number } | null) => (note = at)}
					/>
					{/key}
				</div>
				{#if pinned && note && selected >= 0}
					<span class="hand note" class:comic style="left:{note.x}px; top:{note.y}px" aria-hidden="true">
						{dayOf(selected)} · {plural(counts[selected])}
					</span>
				{/if}
			{/if}
			<!-- Readable before the city loads, and the whole picture without WebGL. -->
			<div class="lots" aria-hidden="true">
				{#each shown.flat() as n, i}<i class="l{level(n)}" class:busiest={offset + i === busiest}></i>{/each}
			</div>
		</div>
		{#if narrow && pages > 1}
			<div class="quarters">
				<button class="btn" onclick={() => turn(-1)} disabled={current === 0} aria-label="Earlier quarter">←</button>
				<span class="mono" aria-live="polite">{quarter}</span>
				<button class="btn" onclick={() => turn(1)} disabled={current === pages - 1} aria-label="Later quarter">→</button>
			</div>
		{/if}
		{#if webgl}
			<div class="controls">
				{#if !still}<button class="btn" onclick={() => (run++, (selected = -1), (pinned = false))}>rebuild city</button>{/if}
				{#if pinned}<button class="btn" onclick={() => (pinned = false)}>{narrow ? 'back to the quarter' : 'back to the whole year'}</button>{/if}
				<button class="btn" onclick={toggleFigureStyle}>{comic ? 'simple pencil style' : 'comic style'}</button>
			</div>
		{/if}
		<div class="tip" aria-live="polite">
			{#if selected >= 0}
				<span class="mono">{dayOf(selected)}</span>
				<strong>{plural(counts[selected])}</strong>
			{:else}
				<span class="mono">{narrow ? 'tap a building to read its day' : 'hover to read a day, click to pick one, or use the arrow keys and Enter'}</span>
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
	/* The pinned day's handwritten note, over its building. */
	.note {
		position: absolute;
		transform: translate(-50%, -100%) rotate(-3deg);
		white-space: nowrap;
		pointer-events: none;
		font-size: 28px;
		color: var(--accent);
		background: var(--paper);
		padding: 0 6px;
		line-height: 1.1;
	}
	.note.comic {
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 500;
		text-transform: uppercase;
		color: var(--sticky-ink);
		background: var(--sticky);
		border: 2px solid var(--ink);
		box-shadow: 3px 3px 0 var(--ink);
		padding: 4px 10px;
		transform: translate(-50%, calc(-100% - 6px));
	}
	.city:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}
	.quarters {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: 12px;
	}
	.quarters button:disabled {
		opacity: 0.35;
		cursor: default;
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
