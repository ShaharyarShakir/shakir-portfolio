<script lang="ts">
	import Figure1 from './Figure1.svelte';
	import Figure2 from './Figure2.svelte';
	import Figure3 from './Figure3.svelte';
	import Figure4 from './Figure4.svelte';
	import Figure5 from './Figure5.svelte';
	import Heading from './Heading.svelte';

	const figures = [
		['DevOps', 'A cluster where pods spawn, fail and heal themselves.'],
		['Finale', 'The whole system as one diagram, forming "SS".'],
	];
</script>

<section id="journey" class="wrap section">
	<Heading id="journey" note="seven figures, sketched then compiled" />
	<Figure1 />
	<Figure2 />
	<Figure3 />
	<Figure4 />
	<Figure5 />
	<div class="grid-cards">
		{#each figures as [title, caption], i}
			<figure id="fig-{i + 6}">
				<div class="plate"><span class="pending">3D figure to come</span></div>
				<figcaption>
					<span class="hand">fig. {i + 6} — {title.toLowerCase()}</span>
					<p class="muted">{caption}</p>
				</figcaption>
			</figure>
		{/each}
	</div>
</section>

<style>
	.plate {
		aspect-ratio: 4 / 3;
		display: grid;
		place-items: center;
		background: var(--card);
		border: 1px dashed var(--graphite);
		margin-bottom: 8px;
	}
</style>
