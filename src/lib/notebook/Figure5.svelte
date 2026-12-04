<script lang="ts">
	import { pipeline } from '$lib/3d/fig5/geometry';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={pipeline}
	number={5}
	name="mlops"
	keys={['version → package → train → evaluate → deploy']}
	caption="A model versioned, containerized and moving from train to deploy."
	label="a model moving along five stages: version, package, train, evaluate and deploy."
>
	{#snippet fallback()}<Wire def={pipeline} />{/snippet}
</Figure>
