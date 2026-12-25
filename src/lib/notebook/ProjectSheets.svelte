<script lang="ts">
	import { layerLabel, type Entry } from './content';
	import Sketch from './Sketch.svelte';

	let { entries }: { entries: Entry[] } = $props();

	let at = $state(0);
	/** The sketch waits until the sheet is on screen, so it is not drawn unseen. */
	let seen = $state(false);
	const entry = $derived(entries[at] ?? entries[0]);
	const go = (to: number) => (at = (to + entries.length) % entries.length);

	function watch(node: HTMLElement) {
		const observer = new IntersectionObserver(
			([hit]) => {
				if (hit.isIntersecting) seen = true;
			},
			{ threshold: 0.35 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}

	/** Arrow keys change sheet while focus is on the sheet or its index. */
	function onkeydown(e: KeyboardEvent) {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
		e.preventDefault();
		go(at + (e.key === 'ArrowRight' ? 1 : -1));
		const index = (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('.index button');
		if ((e.target as HTMLElement).closest('.index')) index[at].focus();
	}
</script>

<!-- The listener only adds arrow keys to the buttons inside. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="drawings" role="group" aria-label="Projects, one drawing sheet each" {onkeydown} {@attach watch}>
	<article class="sheet">
		<div class="frame">
			<div class="drawing">
				{#key entry.slug}
					<img src={entry.image} alt={entry.imageAlt} loading="lazy" />
				{/key}
				<!-- Every note shares one cell, so the longest sets the height and the index stays put. -->
				<div class="notes">
					{#each entries as other (other.slug)}
						<div class:off={other.slug !== entry.slug}>
							<p class="muted">{other.description}</p>
							<p class="tags">{#each other.techs as tech}<span class="tag">{tech.label}</span>{/each}</p>
						</div>
					{/each}
				</div>
			</div>

			<figure>
				<figcaption>
					<span class="hand">fig. how it works</span>
					{#if !entry.confirmed}<span class="mono">draft sketch</span>{/if}
				</figcaption>
				{#key entry.slug}
					<div class="plan wide">
						<Sketch nodes={entry.nodes} edges={entry.edges} draw={seen} />
					</div>
					<div class="plan tall">
						<Sketch nodes={entry.nodes} edges={entry.edges} draw={seen} tall />
					</div>
				{/key}
			</figure>

			<div class="titleblock">
				<div class="name">
					<span class="mono">title · No. {entry.no} · {layerLabel(entry.layer)}</span>
					<h3>{entry.title}</h3>
				</div>
				<div class="number">
					<span class="mono">sheet</span>
					<div class="turn">
						<button class="btn" onclick={() => go(at - 1)} aria-label="Previous project">←</button>
						<span class="mono" aria-live="polite">{at + 1} / {entries.length}<span class="sr">: {entry.title}</span></span>
						<button class="btn" onclick={() => go(at + 1)} aria-label="Next project">→</button>
					</div>
				</div>
				<div class="links">
					<a class="btn primary" href="/projects/{entry.slug}">case study →</a>
					{#if entry.github}<a class="mono" href={entry.github} target="_blank" rel="noopener">code ↗</a>{/if}
					{#if entry.href && entry.href !== entry.github}<a class="mono" href={entry.href} target="_blank" rel="noopener">live ↗</a>{/if}
				</div>
			</div>
		</div>
	</article>

	<div class="index" role="group" aria-label="All sheets">
		{#each entries as other, i (other.slug)}
			<button class="btn" aria-pressed={i === at} onclick={() => go(i)}>{other.no} {other.title}</button>
		{/each}
	</div>
</div>

<style>
	.drawings {
		margin-top: 28px;
	}
	/* A drawing border: heavy outer line, fine inner line. */
	.sheet {
		background: var(--paper);
		border: 2px solid var(--ink);
		padding: 5px;
	}
	.frame {
		border: 1px solid var(--ink);
	}
	.drawing {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: 24px;
		align-items: center;
		padding: 18px;
		border-bottom: 1px dashed var(--grid);
	}
	img {
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		object-position: top;
		border: 1px solid var(--grid);
	}
	figure {
		padding: 6px 18px 14px;
	}
	figcaption {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
	}
	/* A fixed height, so the title block does not move between sheets. */
	.plan {
		display: flex;
		align-items: center;
		height: 170px;
	}
	.tall {
		display: none;
	}
	.notes {
		display: grid;
	}
	.notes > div {
		grid-area: 1 / 1;
	}
	.off {
		visibility: hidden;
	}
	.tags {
		margin-top: 10px;
	}
	.titleblock {
		display: grid;
		grid-template-columns: minmax(0, 2fr) auto minmax(0, 1.3fr);
		border-top: 1px solid var(--ink);
	}
	.titleblock > div {
		padding: 10px 18px;
	}
	.titleblock > div + div {
		border-left: 1px solid var(--ink);
	}
	h3 {
		font-size: clamp(22px, 2.4vw, 30px);
	}
	.turn,
	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}
	.turn {
		flex-wrap: nowrap;
		margin-top: 4px;
		white-space: nowrap;
	}
	.index {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 14px;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	@media (max-width: 859px) {
		.drawing {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
		}
		/* On one column, matching the longest note would leave a large gap. */
		.off {
			display: none;
		}
		/* Phones read the sketch top to bottom, so nothing is cut off or shrunk. */
		.wide {
			display: none;
		}
		.tall {
			display: flex;
			/* Room for five steps, the longest sketch. */
			height: clamp(260px, 74vw, 320px);
		}
		figure {
			padding-inline: 10px;
		}
		.titleblock {
			grid-template-columns: minmax(0, 1fr);
		}
		.titleblock > div + div {
			border-left: 0;
			border-top: 1px solid var(--ink);
		}
		/* A plain list, so no name is cut off at the edge. */
		.index {
			flex-direction: column;
		}
		.index button {
			text-align: left;
		}
	}
</style>
