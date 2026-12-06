<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import Figure from './Figure.svelte';
	import Figure1, { figure as systems } from './Figure1.svelte';
	import Figure2, { figure as fullStack } from './Figure2.svelte';
	import Figure3, { figure as webMobile } from './Figure3.svelte';
	import Figure4, { figure as ai } from './Figure4.svelte';
	import Figure5, { figure as mlops } from './Figure5.svelte';
	import Figure6, { figure as devops } from './Figure6.svelte';
	import Figure7, { figure as whole } from './Figure7.svelte';
	import Heading from './Heading.svelte';
	import { loadScrollTrigger } from './scroll';
	import Wire from './Wire.svelte';

	const figures = [systems, fullStack, webMobile, ai, mlops, devops, whole];
	/** Screens that can hold a whole figure under the header, for people who allow motion. */
	const ROOM = '(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)';
	/** How long the scroll must rest on a figure before it is drawn, so passing ones are skipped. */
	const SETTLE = 60;
	/** How long, in seconds, the journey takes to catch up with the scroll. */
	const SCRUB = 0.4;

	/** The stacked figures render first, and stay where pinning does not suit. */
	let pinned = $state(false);
	let track = $state<HTMLElement>();
	let stage = $state<HTMLElement>();
	/** The figure the scroll is on, and the one being drawn. */
	let at = $state(0);
	let shown = $state(0);
	/** How far through its stretch of scroll, from 0 to 1. */
	let within = $state(0.5);
	/** After the first figure, the ones reached by scrolling sketch faster. */
	let moved = $state(false);

	/** Set once ScrollTrigger has taken over from the plain scroll listener. */
	let scrubbed = false;

	/** The length of scroll that the stage stays pinned for. */
	const length = () => (track && stage ? track.offsetHeight - stage.offsetHeight : 0);
	const header = () => (stage && parseFloat(getComputedStyle(stage).top)) || 0;

	/** `progress` is how far through the whole journey, from 0 to 1. */
	function place(progress: number) {
		const steps = Math.min(figures.length - 0.001, Math.max(0, progress * figures.length));
		const figure = Math.floor(steps);
		// `read` runs inside an effect: reading `at` there would make that effect depend on it and
		// rebuild the scroll trigger on every figure change, so the drawn figure never settled.
		if (figure !== untrack(() => at)) at = figure;
		within = steps - figure;
	}

	function read() {
		if (scrubbed || !track || length() <= 0) return;
		place((header() - track.getBoundingClientRect().top) / length());
	}

	$effect(() => {
		const next = at;
		const timer = setTimeout(() => {
			if (next !== untrack(() => shown)) moved = true;
			shown = next;
		}, SETTLE);
		return () => clearTimeout(timer);
	});

	// The screenshots either side are fetched early, so a figure is not left waiting for them.
	const warmed: Record<string, boolean> = {};
	$effect(() => {
		if (!pinned) return;
		for (const figure of [figures[at - 1], figures[at + 1]]) {
			for (const { slides } of figure?.def.screens ?? []) {
				for (const { src } of slides) {
					if (warmed[src]) continue;
					warmed[src] = true;
					new Image().src = src;
				}
			}
		}
	});

	$effect(() => {
		if (!pinned || !track || !stage) return;
		const trigger = track;
		read();
		let gone = false;
		let stop: (() => void) | undefined;
		// If this fails to load, the scroll listener carries on unsmoothed.
		loadScrollTrigger().then(({ gsap, ScrollTrigger }) => {
			if (gone) return;
			const journey = { progress: 0 };
			const tween = gsap.to(journey, {
				progress: 1,
				ease: 'none',
				onUpdate: () => place(journey.progress),
				scrollTrigger: { trigger, start: () => `top ${header()}px`, end: () => `+=${length()}`, scrub: SCRUB, invalidateOnRefresh: true },
			});
			scrubbed = true;
			// Content above can change height without the window resizing, which moves the journey.
			let timer: ReturnType<typeof setTimeout>;
			const resized = new ResizeObserver(() => {
				clearTimeout(timer);
				timer = setTimeout(() => ScrollTrigger.refresh(), 200);
			});
			resized.observe(document.body);
			stop = () => {
				clearTimeout(timer);
				resized.disconnect();
				tween.scrollTrigger?.kill();
				tween.kill();
				scrubbed = false;
			};
		});
		return () => {
			gone = true;
			stop?.();
		};
	});

	onMount(() => {
		if (!document.createElement('canvas').getContext('webgl2')) return;
		const room = matchMedia(ROOM);
		const fit = () => (pinned = room.matches);
		fit();
		room.addEventListener('change', fit);
		return () => room.removeEventListener('change', fit);
	});
</script>

<svelte:window onscroll={read} onresize={read} />

<section id="journey" class="wrap section">
	<Heading id="journey" note="seven figures, sketched then compiled" />
	{#if pinned}
		<div class="track" style="--count:{figures.length}" bind:this={track}>
			{#each figures as { number }, i}
				<span class="mark" id="fig-{number}" style="--i:{i}"></span>
			{/each}
			<div class="stage" bind:this={stage}>
				<nav aria-label="Figures in the journey">
					{#each figures as { number, name }, i}
						<a class="mono" href="#fig-{number}" aria-current={i === at ? 'step' : undefined}>
							{number}<span class="name">{name}</span>
						</a>
					{/each}
				</nav>
				<Figure {...figures[shown]} pinned quick={moved} turn={(within - 0.5) * 0.3}>
					{#snippet fallback()}<Wire def={figures[shown].def} />{/snippet}
				</Figure>
			</div>
		</div>
		<!-- Only one figure is on the page at a time, so all seven are also listed for screen readers. -->
		<ol class="sr-only">
			{#each figures as { name, caption }}
				<li>{name}: {caption}</li>
			{/each}
		</ol>
	{:else}
		<Figure1 />
		<Figure2 />
		<Figure3 />
		<Figure4 />
		<Figure5 />
		<Figure6 />
		<Figure7 />
	{/if}
</section>

<style>
	.track {
		--header: 59px;
		/* The scroll each figure gets. */
		--step: 90svh;
		position: relative;
		height: calc(var(--count) * var(--step) + 100svh - var(--header));
	}
	.stage {
		position: sticky;
		top: var(--header);
		height: calc(100svh - var(--header));
		display: flex;
		flex-direction: column;
		justify-content: center;
	}
	.stage :global(figure) {
		margin-top: 10px;
	}
	/* Where a link to a figure lands: a little way into its stretch. */
	.mark {
		position: absolute;
		top: calc((var(--i) + 0.35) * var(--step));
		scroll-margin-top: var(--header);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 18px;
	}
	nav a {
		text-decoration: none;
		border-bottom: 2px solid transparent;
		padding-block: 4px;
	}
	.name {
		margin-left: 0.6em;
	}
	nav a:hover {
		color: var(--accent);
	}
	nav a[aria-current] {
		color: var(--ink);
		border-color: var(--accent);
	}
	@media (max-width: 1100px) {
		/* Names would wrap, so only the current figure keeps its own. */
		nav a:not([aria-current]) .name {
			display: none;
		}
	}
</style>
