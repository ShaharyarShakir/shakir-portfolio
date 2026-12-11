<script module lang="ts">
	import { pipeline } from '$lib/3d/fig5/geometry';

	/** Also read by the pinned journey, which draws every figure on one canvas. */
	export const figure = {
		def: pipeline,
		number: 5,
		name: 'model engineering',
		keys: ['version → package → train → evaluate → deploy'],
		caption: 'A model versioned, containerized and moving from train to deploy.',
		label: 'a model moving along five stages: version, package, train, evaluate and deploy.',
	};
</script>

<script lang="ts">
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure {...figure}>
	{#snippet fallback()}<Wire def={figure.def} />{/snippet}
</Figure>
