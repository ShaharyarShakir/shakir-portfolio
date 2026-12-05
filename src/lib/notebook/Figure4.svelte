<script module lang="ts">
	import { network } from '$lib/3d/fig4/geometry';
	import { about } from '$lib/data/about';

	/** Also read by the pinned journey, which draws every figure on one canvas. */
	export const figure = {
		def: network,
		number: 4,
		name: 'ai',
		caption: 'Tokens flowing into a neural network, with attention lines drawing as it writes.',
		label: `a neural network, drawn as columns of connected neurons, writing the words “${about.tagline}” one token at a time, with attention arcs back to earlier words.`,
	};
</script>

<script lang="ts">
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure {...figure}>
	{#snippet fallback()}<Wire def={figure.def} />{/snippet}
</Figure>
