<script lang="ts">
	import { screens } from '$lib/3d/fig3/geometry';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={screens}
	number={3}
	name="web + mobile"
	caption="Browser windows and phones showing my project screenshots."
	label="two browser windows showing BarbHQ, Brainrot Studio, AI Gym Planner and Gossip, and a phone showing WanderWise AI. A second phone is waiting for the BarbHQ mobile screenshot."
>
	{#snippet fallback()}<Wire def={screens} />{/snippet}
</Figure>
