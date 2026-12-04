<script lang="ts">
	import type { Component } from 'svelte';
	import { onMount } from 'svelte';
	import type { Anchor } from '$lib/3d/stack/StackScene.svelte';
	import { stack } from '$lib/data/stack';
	import Heading from './Heading.svelte';

	/** The journey figure that goes with each layer. */
	const figureOf: Record<string, number> = { systems: 1, 'full-stack': 2, web: 3, mobile: 3, ai: 4, mlops: 5, devops: 6 };

	let selected = $state(-1);
	const layer = $derived(stack[selected]);
	const toggle = (i: number) => (selected = selected === i ? -1 : i);

	let Stage = $state.raw<Component<Record<string, unknown>>>();
	let frame: HTMLElement;
	let visible = $state(false);
	let still = $state(false);
	let comic = $state(true);
	let run = $state(0);
	let landed = $state(0);
	let pointer = $state({ x: 0, y: 0 });
	const rows = $state<HTMLElement[]>([]);

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const readMotion = () => (still = motion.matches);
		readMotion();
		motion.addEventListener('change', readMotion);
		try {
			comic = localStorage.getItem('figure-style') !== 'pencil';
		} catch {
			// Blocked storage: keep the default.
		}

		// Without WebGL the flat list below stays.
		let observer: IntersectionObserver | undefined;
		if (document.createElement('canvas').getContext('webgl2')) {
			let loading = false;
			observer = new IntersectionObserver(
				([entry]) => {
					visible = entry.isIntersecting;
					if (visible && !loading) {
						loading = true;
						import('$lib/3d/stack/StackStage.svelte').then(
							(module) => (Stage = module.default as unknown as Component<Record<string, unknown>>),
							() => (loading = false),
						);
					}
				},
				{ threshold: 0.25 },
			);
			observer.observe(frame);
		}
		return () => {
			observer?.disconnect();
			motion.removeEventListener('change', readMotion);
		};
	});

	/** Keeps each label level with its layer. Written straight to the DOM: it runs every frame. */
	function place(anchors: Anchor[]) {
		for (const [i, { shown, x, y }] of anchors.entries()) {
			const row = rows[i];
			if (!row) continue;
			row.style.top = `${y}px`;
			row.style.visibility = shown ? 'visible' : 'hidden';
			row.style.setProperty('--leader', `${Math.max(0, row.offsetLeft - x - 4)}px`);
		}
	}

	function restyle() {
		comic = !comic;
		try {
			localStorage.setItem('figure-style', comic ? 'comic' : 'pencil');
		} catch {
			// Without storage the pick lasts until the page is left.
		}
	}

	function move(event: PointerEvent) {
		if (event.pointerType !== 'mouse') return;
		const box = frame.getBoundingClientRect();
		pointer = { x: (event.clientX - box.left) / box.width - 0.5, y: (event.clientY - box.top) / box.height - 0.5 };
	}
</script>

<section id="stack" class="wrap section">
	<Heading id="stack" note="seven layers, one engineer" />
	<div class="layout">
		<div>
			<div class="tower" class:live={Stage} bind:this={frame} onpointermove={move} onpointerleave={() => (pointer = { x: 0, y: 0 })} role="presentation">
				{#if Stage}
					<div class="canvas" aria-hidden="true">
						<Stage
							count={stack.length}
							{selected}
							{visible}
							{still}
							{comic}
							{pointer}
							{run}
							onselect={toggle}
							onlanded={(n: number) => (landed = n)}
							onanchors={place}
						/>
					</div>
				{/if}
				<!-- Top layer first, so the reading order matches the picture. -->
				<ol>
					{#each stack.map((l, i) => ({ ...l, i })).reverse() as l (l.id)}
						<li bind:this={rows[l.i]}>
							<button class:on={selected === l.i} aria-pressed={selected === l.i} onclick={() => toggle(l.i)}>
								<span class="hand">0{l.i + 1}</span>
								<span class="mono tick">[{l.tools.length ? 'x' : ' '}]</span>
								<span class="name">{l.label}</span>
							</button>
						</li>
					{/each}
				</ol>
			</div>
			{#if Stage}
				<div class="controls">
					<span class="mono status" aria-hidden="true">
						{landed === stack.length ? 'all 7 layers landed' : `building… ${landed}/${stack.length}`}
					</span>
					{#if !still}<button class="btn" onclick={() => (run++, (selected = -1))}>rebuild stack</button>{/if}
					<button class="btn" aria-pressed={comic} onclick={restyle}>comic style</button>
				</div>
			{/if}
		</div>
		<div class="card" aria-live="polite">
			{#if layer}
				<span class="mono">layer 0{selected + 1} of 07</span>
				<h3>{layer.label}</h3>
				<p class="mt-3">
					{#each layer.tools as tool}<span class="tag">{tool}</span>{:else}<span class="pending">projects and tools to be added</span>{/each}
				</p>
				<p class="mt-3"><a class="mono" href="#fig-{figureOf[layer.id]}">see fig. {figureOf[layer.id]} →</a></p>
			{:else}
				<span class="mono">click a layer to inspect it</span>
			{/if}
		</div>
	</div>
</section>

<style>
	.layout {
		display: grid;
		grid-template-columns: 1.7fr 1fr;
		gap: 28px;
		margin-top: 24px;
		align-items: center;
	}
	.layout > * {
		min-width: 0;
	}
	.tower {
		--labels: 215px;
		position: relative;
		height: clamp(420px, 70svh, 560px);
		touch-action: pan-y;
	}
	ol {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 10px;
		height: 100%;
	}
	li button {
		display: flex;
		align-items: baseline;
		gap: 8px;
		cursor: pointer;
		text-align: left;
		white-space: nowrap;
		font-family: var(--mono);
		font-size: 14px;
	}
	li .hand {
		width: 22px;
	}
	button.on .name {
		color: var(--accent);
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.canvas {
		position: absolute;
		/* A little under the labels, so a layer that slides out is not cut off. */
		inset: 0 calc(var(--labels) - 26px) 0 0;
	}
	/* With the tower drawn, the list becomes its labels. */
	.live ol {
		display: block;
		height: 0;
	}
	.live li {
		position: absolute;
		left: calc(100% - var(--labels));
		width: var(--labels);
		transform: translateY(-50%);
		visibility: hidden;
	}
	/* Dotted leader from the layer's corner to its label. */
	.live li::before {
		content: '';
		position: absolute;
		top: 50%;
		right: 100%;
		width: var(--leader, 0px);
		border-top: 1px dotted var(--graphite);
	}
	.live li button {
		padding: 4px 6px;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-top: 8px;
	}
	.status {
		margin-right: auto;
		color: var(--graphite);
		font-size: 13px;
	}
	@media (max-width: 760px) {
		.layout {
			grid-template-columns: 1fr;
		}
		.tower {
			--labels: 150px;
			height: 360px;
		}
		/* No room to overlap here: the labels have no number in front to spare. */
		.canvas {
			inset-inline-end: calc(var(--labels) - 6px);
		}
		li .hand {
			display: none;
		}
		li button {
			font-size: 11px;
		}
	}
</style>
