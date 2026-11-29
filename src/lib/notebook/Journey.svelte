<script lang="ts">
	import Figure1 from './Figure1.svelte';
	import Heading from './Heading.svelte';

	const figures = [
		['Full-stack', 'A server rack and a database, with request packets flowing.'],
		['Web + mobile', 'Browser windows and phones showing my project screenshots.'],
		['AI', 'Tokens flowing into a transformer as attention lines draw.'],
		['MLOps', 'A model versioned, containerized and moving from train to deploy.'],
		['DevOps', 'A cluster where pods spawn, fail and heal themselves.'],
		['Finale', 'The whole system as one diagram, forming "SS".'],
	];
</script>

<section id="journey" class="wrap section">
	<Heading id="journey" note="seven figures, sketched then compiled" />
	<Figure1 />
	<div class="grid-cards">
		{#each figures as [title, caption], i}
			<figure id="fig-{i + 2}">
				<div class="plate"><span class="pending">3D figure to come</span></div>
				<figcaption>
					<span class="hand">fig. {i + 2} — {title.toLowerCase()}</span>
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
