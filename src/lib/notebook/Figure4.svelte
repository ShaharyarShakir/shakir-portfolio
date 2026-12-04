<script lang="ts">
	import { transformer } from '$lib/3d/fig4/geometry';
	import { about } from '$lib/data/about';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={transformer}
	number={4}
	name="ai"
	caption="Tokens flowing into a transformer, with attention lines drawing as it writes."
	label="a transformer writing the words “{about.tagline}” one token at a time, with attention arcs back to earlier words."
>
	{#snippet fallback()}<Wire def={transformer} />{/snippet}
</Figure>
