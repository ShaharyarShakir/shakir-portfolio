<script lang="ts">
	import { stack } from '$lib/data/stack';
	import { onMount } from 'svelte';
	import { entries, layerLabel } from './content';
	import Sketch from './Sketch.svelte';

	const PAGE = 6;
	let filter = $state('all');
	let limit = $state(PAGE);
	let picked = $state(entries[0].slug);
	let redraws = $state(0);
	// Nothing draws until the spread is on screen.
	let seen = $state(false);
	let spread: HTMLElement;
	let contents: HTMLOListElement;

	const layers = stack.filter((l) => entries.some((e) => e.layer === l.id || e.also.includes(l.id)));
	const shown = $derived(entries.filter((e) => filter === 'all' || e.layer === filter || e.also.some((l) => l === filter)));
	const index = $derived(Math.max(0, shown.findIndex((e) => e.slug === picked)));
	const entry = $derived(shown[index]);
	// Turning past the last listed entry lists the next batch too.
	const listed = $derived(Math.min(shown.length, Math.max(limit, Math.ceil((index + 1) / PAGE) * PAGE)));

	onMount(() => {
		const observer = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				seen = true;
				observer.disconnect();
			},
			{ threshold: 0.2 },
		);
		observer.observe(spread);
		return () => observer.disconnect();
	});

	// On narrow screens the contents are a sideways strip; keep the open entry in it.
	$effect(() => {
		const row = contents.children[index] as HTMLElement | undefined;
		if (row && contents.scrollWidth > contents.clientWidth)
			contents.scrollTo({ left: row.offsetLeft - contents.offsetLeft - 12 });
	});

	// The contents are real links, so they work without JavaScript and in a new tab.
	function open(event: MouseEvent, slug: string) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		picked = slug;
	}

	function show(next: string) {
		filter = next;
		limit = PAGE;
	}

	function turn(step: number) {
		picked = shown[(index + step + shown.length) % shown.length].slug;
	}
</script>

<div class="filters" role="group" aria-label="Filter projects by layer">
	<button class="chip" aria-pressed={filter === 'all'} onclick={() => show('all')}>all</button>
	{#each layers as l}
		<button class="chip" aria-pressed={filter === l.id} onclick={() => show(l.id)}>{layerLabel(l.id)}</button>
	{/each}
</div>

<svelte:head>
	<noscript><style>#projects li { display: list-item !important; }</style></noscript>
</svelte:head>

<div class="spread" bind:this={spread}>
	<nav class="left" aria-label="Project contents">
		<p class="mono">CONTENTS · {shown.length}</p>
		<ol bind:this={contents}>
			{#each shown as e, i (e.slug)}
				<!-- Every link stays in the page, for search engines and for readers without JavaScript. -->
				<li class:later={i >= listed}>
					<a href="/projects/{e.slug}" aria-current={e.slug === entry.slug ? 'true' : undefined} onclick={(event) => open(event, e.slug)}>
						<span class="mono">{e.no}</span>
						<span class="name">{e.title}</span>
						<span class="leader" aria-hidden="true"></span>
						<span class="mono layer">{layerLabel(e.layer)}</span>
					</a>
				</li>
			{/each}
		</ol>
		{#if listed < shown.length}
			<button class="btn more" onclick={() => (limit = listed + PAGE)}>load more ({shown.length - listed} left) ↓</button>
		{/if}
		<a class="mono all" href="/projects">browse as cards →</a>
	</nav>

	<div class="right">
		{#key `${entry.slug}:${redraws}`}
			<article>
				<p class="mono">No. {entry.no} · {layerLabel(entry.layer)}</p>
				<h3>{entry.title}</h3>
				<figure>
					<span class="tape" aria-hidden="true"></span>
					<img src={entry.image} alt={entry.imageAlt} loading="lazy" width="640" height="320" />
				</figure>
				<p class="muted">{entry.description}</p>
				<div class="sketch">
					<Sketch nodes={entry.nodes} edges={entry.edges} draw={seen} />
				</div>
				<p class="under">
					<span class="hand">{entry.confirmed ? 'how it fits together' : 'draft sketch'}</span>
					<button class="mono" onclick={() => redraws++}>redraw ↺</button>
				</p>
				<p>{#each entry.techs as tech}<span class="tag">{tech.label}</span>{/each}</p>
				<p class="links">
					<a class="btn primary" href="/projects/{entry.slug}">open case study →</a>
					{#if entry.github}<a class="mono" href={entry.github} target="_blank" rel="noopener">code ↗</a>{/if}
					{#if entry.href && entry.href !== entry.github}<a class="mono" href={entry.href} target="_blank" rel="noopener">live ↗</a>{/if}
				</p>
			</article>
		{/key}
		<div class="turner">
			<button class="btn" onclick={() => turn(-1)} disabled={shown.length < 2}>← back</button>
			<span class="mono" aria-live="polite">{index + 1} / {shown.length}<span class="sr-only">, {entry.title}</span></span>
			<button class="btn" onclick={() => turn(1)} disabled={shown.length < 2}>next →</button>
		</div>
	</div>
</div>

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 24px;
	}
	.chip {
		font-family: var(--hand);
		font-size: 28px;
		line-height: 1;
		height: 42px;
		padding: 0 16px;
		color: var(--graphite);
		border: 1.5px solid transparent;
		border-radius: 999px;
		cursor: pointer;
	}
	.chip[aria-pressed='true'] {
		color: var(--accent);
		border-color: var(--accent);
	}
	.spread {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		margin-top: 20px;
		background: var(--card);
		border: 1px solid var(--graphite);
		border-radius: 6px;
		/* The pages underneath. */
		box-shadow:
			4px 4px 0 var(--paper),
			5px 5px 0 var(--graphite),
			9px 9px 0 var(--paper),
			10px 10px 0 var(--grid);
	}
	.left,
	.right {
		min-width: 0;
		padding: 24px clamp(16px, 2.6vw, 32px);
	}
	.left {
		display: flex;
		flex-direction: column;
		gap: 10px;
		border-right: 2px dashed var(--grid);
	}
	ol {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	ol a {
		display: flex;
		align-items: baseline;
		gap: 10px;
		padding: 8px 6px;
		text-decoration: none;
		border-bottom: 1px solid var(--grid);
	}
	.name {
		font-family: var(--serif);
		font-size: 17px;
	}
	.leader {
		flex: 1;
		min-width: 12px;
		border-bottom: 2px dotted var(--grid);
	}
	.layer {
		font-size: 11px;
		white-space: nowrap;
	}
	ol a:hover .name {
		text-decoration: underline;
		text-decoration-color: var(--accent);
	}
	ol a[aria-current] {
		background: var(--paper);
		box-shadow: inset 3px 0 0 var(--accent);
	}
	.later {
		display: none;
	}
	.more {
		align-self: flex-start;
	}
	.all {
		margin-top: auto;
		padding-top: 12px;
	}
	.right {
		display: flex;
		flex-direction: column;
		background: var(--paper);
		border-radius: 0 6px 6px 0;
	}
	article {
		display: flex;
		flex-direction: column;
		gap: 11px;
	}
	figure {
		position: relative;
		margin: 6px 0;
		padding: 8px;
		background: var(--polaroid);
		border: 1px solid var(--grid);
		transform: rotate(-0.8deg);
	}
	.tape {
		position: absolute;
		top: -12px;
		left: calc(50% - 48px);
		width: 96px;
		height: 24px;
		background: var(--tape);
		transform: rotate(-3deg);
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 2 / 1;
		object-fit: cover;
		object-position: top;
	}
	/* The sketch scrolls sideways before its labels get too small to read. */
	.sketch {
		overflow-x: auto;
	}
	.sketch :global(svg) {
		min-width: 480px;
	}
	.under {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: -10px;
	}
	.under button {
		cursor: pointer;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
	}
	.turner {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
		margin-top: auto;
		padding-top: 22px;
	}
	@media (prefers-reduced-motion: no-preference) {
		article {
			animation: page 0.35s ease-out;
		}
	}
	@keyframes page {
		from {
			opacity: 0;
			transform: translateX(14px);
		}
	}
	@media (max-width: 860px) {
		.spread {
			grid-template-columns: minmax(0, 1fr);
		}
		.left {
			border-right: 0;
			border-bottom: 2px dashed var(--grid);
		}
		ol {
			display: flex;
			gap: 8px;
			overflow-x: auto;
			padding-bottom: 6px;
		}
		ol a {
			white-space: nowrap;
			border: 1px solid var(--grid);
		}
		.leader,
		.layer {
			display: none;
		}
		.right {
			border-radius: 0 0 6px 6px;
		}
		.turner .btn {
			padding-inline: 8px;
		}
	}
</style>
