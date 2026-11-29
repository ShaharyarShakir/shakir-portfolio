<script lang="ts">
	import Heading from './Heading.svelte';

	const lots = Array.from({ length: 52 * 7 });
	const stats = ['contributions', 'longest streak', 'busiest day', 'public repos'];
</script>

<section id="opensource" class="wrap section">
	<Heading id="opensource" note="every building will be a day" />
	<div class="city" aria-hidden="true">{#each lots as _}<i></i>{/each}</div>
	<p><span class="pending">GitHub data not connected yet: these are empty lots</span></p>
	<div class="stats">
		{#each stats as label}
			<div class="card"><span class="mono">{label}</span><b>—</b></div>
		{/each}
	</div>
	<p class="mono mt-4">TOP LANGUAGES</p>
	<p class="muted">—</p>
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
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
		gap: 14px;
		margin-top: 24px;
	}
	b {
		display: block;
		font-family: var(--serif);
		font-size: 34px;
		font-weight: 500;
	}
</style>
