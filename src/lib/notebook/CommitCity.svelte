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
					['longest streak', `${calendar.longestStreak} days`],
					['current streak', `${calendar.currentStreak} days`],
					['busiest day', `${peak} commits`],
				]
			: [],
	);

	// A phone gets the year as a flat calendar in three rows: the 3D city is unreadable that small.
	const PER_ROW = 18;
	const month = (index: number) => new Date(start + index * 86_400_000).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
	const rows = $derived(
		Array.from({ length: Math.ceil(weeks.length / PER_ROW) }, (_, row) => {
			const from = row * PER_ROW * 7;
			const days = counts.slice(from, from + PER_ROW * 7);
			return { from, days, label: `${month(from)} – ${month(from + days.length - 1)}` };
		}),
	);
	let narrow = $state(false);

	function tap(event: MouseEvent) {
		const index = (event.target as HTMLElement).dataset.day;
		if (index !== undefined) selected = Number(index);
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
			observer = new IntersectionObserver(
				([entry]) => (visible = entry.isIntersecting),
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

	// Loaded the first time it is on a wide screen, so turning a phone sideways brings it in.
	let loading = false;
	$effect(() => {
		if (!webgl || !visible || narrow || loading) return;
		loading = true;
		import('$lib/3d/city/CityStage.svelte').then(
			(module) => (Stage = module.default as unknown as Component<Record<string, unknown>>),
			() => (loading = false),
		);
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
	}
</script>

<section id="opensource" class="wrap section">
	<Heading id="opensource" note="every building will be a day" />
	{#if calendar}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			class="city"
			class:live={Stage && !narrow}
			bind:this={frame}
			onpointermove={move}
			onpointerleave={() => (pointer = { x: 0, y: 0 })}
			onkeydown={key}
			tabindex="0"
			role="group"
			aria-label="Daily GitHub contributions over the past year. Use the arrow keys to move between days, and Enter to pick one."
		>
			{#if Stage && !narrow}
				<div class="canvas" aria-hidden="true">
					{#key shape}
					<Stage
						{weeks}
						{selected}
						{pinned}
						{visible}
						{still}
						{comic}
						{pointer}
						{run}
						onselect={(i: number) => (selected = i)}
						onpick={pick}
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
				{#each counts as n, i}<i class="l{level(n)}" class:busiest={i === busiest}></i>{/each}
			</div>
			<!-- A tap target only: keyboards use the arrow keys on the group around this. -->
			<div class="calendar" aria-hidden="true" onclick={tap}>
				{#each rows as row}
					<span class="mono">{row.label}</span>
					<div class="row" style:--weeks={PER_ROW}>
						{#each row.days as n, i}
							<i class="l{level(n)}" class:busiest={row.from + i === busiest} class:picked={row.from + i === selected} data-day={row.from + i}></i>
						{/each}
					</div>
				{/each}
			</div>
		</div>
		{#if webgl && !narrow}
			<div class="controls">
				{#if !still}<button class="btn" onclick={() => (run++, (selected = -1), (pinned = false))}>rebuild city</button>{/if}
				{#if pinned}<button class="btn" onclick={() => (pinned = false)}>back to the whole year</button>{/if}
				<button class="btn" onclick={toggleFigureStyle}>{comic ? 'simple pencil style' : 'comic style'}</button>
			</div>
		{/if}
		<div class="tip" aria-live="polite">
			{#if selected >= 0}
				<span class="mono">{dayOf(selected)}</span>
				<strong>{plural(counts[selected])}</strong>
			{:else}
				<span class="mono">{narrow ? 'tap a day to read it' : 'hover to read a day, click to pick one, or use the arrow keys and Enter'}</span>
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
	:is(.lots, .calendar) i {
		display: block;
		aspect-ratio: 1;
		border: 1px solid var(--graphite);
		opacity: 0.35;
	}
	:is(.lots, .calendar) i.l1 {
		background: color-mix(in srgb, var(--accent) 25%, transparent);
		opacity: 0.7;
	}
	:is(.lots, .calendar) i.l2 {
		background: color-mix(in srgb, var(--accent) 45%, transparent);
		opacity: 0.8;
	}
	:is(.lots, .calendar) i.l3 {
		background: color-mix(in srgb, var(--accent) 70%, transparent);
		opacity: 0.9;
	}
	:is(.lots, .calendar) i.l4 {
		background: var(--accent);
		opacity: 1;
	}
	:is(.lots, .calendar) i.busiest {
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
	.calendar {
		display: none;
	}
	@media (max-width: 600px) {
		.city {
			height: auto;
		}
		.lots {
			display: none;
		}
		.calendar {
			display: block;
		}
		.row {
			display: grid;
			grid-template-columns: repeat(var(--weeks), minmax(0, 1fr));
			grid-template-rows: repeat(7, auto);
			grid-auto-flow: column;
			gap: 2px;
			margin: 4px 0 16px;
		}
		.calendar i.picked {
			outline: 2px solid var(--ink);
			opacity: 1;
		}
	}
</style>
