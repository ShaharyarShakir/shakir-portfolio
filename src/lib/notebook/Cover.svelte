<script lang="ts">
	import { about } from '$lib/data/about';
	import CoverName from './CoverName.svelte';
	import CoverFigure from './CoverFigure.svelte';
	import { entryNo } from './content';
</script>

<section id="cover" class="wrap cover">
	<div>
		<span class="mono">ENTRY {entryNo('cover')} · SKETCH IT. BUILD IT. SHIP IT.</span>
		<CoverName name={about.name} initials={about.initials} />
		<p class="title mono">{about.title}</p>
		<p class="available"><span class="dot"></span> Open to {about.availability.toLowerCase()}</p>
		<p class="hand">scroll to turn the page ↓</p>
	</div>
	<CoverFigure />
</section>

<style>
	.cover {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		align-items: center;
		gap: 32px;
		padding-block: 36px 8px;
	}
	.available {
		margin-bottom: 20px;
	}
	.dot {
		display: inline-block;
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--accent);
		margin-right: 6px;
	}
	@media (max-width: 860px) {
		.cover {
			grid-template-columns: 1fr;
		}
	}
</style>
