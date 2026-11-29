<script lang="ts">
	import { about } from '$lib/data/about';
	import Chip from './Chip.svelte';
	import { entryNo } from './content';
</script>

<section id="cover" class="wrap cover">
	<div>
		<span class="mono">ENTRY {entryNo('cover')} · SKETCH IT. BUILD IT. SHIP IT.</span>
		<h1>{#each about.name.split(' ') as word}<span>{word} </span>{/each}</h1>
		<p class="title mono">{about.title}</p>
		<p class="lead">{about.tagline}</p>
		<p class="available"><span class="dot"></span> Open to {about.availability.toLowerCase()}</p>
		<p class="hand">scroll to turn the page ↓</p>
	</div>
	<figure>
		<Chip />
		<span class="stamp">DEPLOYED</span>
		<figcaption class="hand">fig. 1 — the chip</figcaption>
	</figure>
</section>

<style>
	.cover {
		min-height: calc(100svh - 60px);
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		align-items: center;
		gap: 32px;
		padding-block: 48px;
	}
	h1 {
		font-size: clamp(60px, 10vw, 150px);
		line-height: 0.92;
		letter-spacing: -0.035em;
		margin: 16px 0 24px;
	}
	h1 span {
		display: block;
	}
	.lead {
		font-size: clamp(17px, 1.6vw, 21px);
		color: var(--graphite);
		margin: 14px 0;
		max-width: 520px;
	}
	.available {
		margin-bottom: 40px;
	}
	.dot {
		display: inline-block;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--accent);
		margin-right: 6px;
	}
	figure {
		position: relative;
		text-align: center;
	}
	.stamp {
		position: absolute;
		right: 0;
		bottom: 40px;
	}
	@media (max-width: 860px) {
		.cover {
			grid-template-columns: 1fr;
		}
	}
</style>
