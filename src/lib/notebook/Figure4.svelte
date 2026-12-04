<script lang="ts">
	import { network } from '$lib/3d/fig4/geometry';
	import { about } from '$lib/data/about';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={network}
	number={4}
	name="ai"
	caption="Tokens flowing into a neural network, with attention lines drawing as it writes."
	label="a neural network, drawn as columns of connected neurons, writing the words “{about.tagline}” one token at a time, with attention arcs back to earlier words."
>
	{#snippet fallback()}<Wire def={network} />{/snippet}
</Figure>
