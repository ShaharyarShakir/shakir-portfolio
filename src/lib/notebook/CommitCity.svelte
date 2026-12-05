<script lang="ts">
	import GitHubPanels from './GitHubPanels.svelte';
	import Heading from './Heading.svelte';

	const lots = Array.from({ length: 52 * 7 });
</script>

<section id="opensource" class="wrap section">
	<Heading id="opensource" note="every building will be a day" />
	<div class="city" aria-hidden="true">{#each lots as _}<i></i>{/each}</div>
	<p><span class="pending">contributions and streaks to be added: these are empty lots</span></p>
	<GitHubPanels />
</section>

<style>
	.city {
		display: grid;
		grid-template-rows: repeat(7, 1fr);
		grid-auto-flow: column;
		gap: 3px;
		margin: 32px 0 14px;
		overflow-x: auto;
	}
	i {
		display: block;
		min-width: 9px;
		aspect-ratio: 1;
		border: 1px solid var(--graphite);
		opacity: 0.4;
	}
</style>
