<script module lang="ts">
	import { screens } from '$lib/3d/fig3/geometry';

	/** Also read by the pinned journey, which draws every figure on one canvas. */
	export const figure = {
		def: screens,
		number: 3,
		name: 'web + mobile',
		caption: 'Browser windows and phones showing my project screenshots.',
		label: 'two browser windows showing BarbHQ, Brainrot Studio, AI Gym Planner and Gossip, and a phone showing WanderWise AI. A second phone is waiting for the BarbHQ mobile screenshot.',
	};
</script>

<script lang="ts">
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure {...figure}>
	{#snippet fallback()}<Wire def={figure.def} />{/snippet}
</Figure>
