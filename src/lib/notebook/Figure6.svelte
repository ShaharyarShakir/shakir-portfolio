<script module lang="ts">
	import { cluster } from '$lib/3d/fig6/geometry';

	/** Also read by the pinned journey, which draws every figure on one canvas. */
	export const figure = {
		def: cluster,
		number: 6,
		name: 'infrastructure',
		caption: 'A cluster where pods spawn, fail and heal themselves.',
		label: 'a control plane connected to three worker nodes, where a failing pod is removed and a new one takes its place.',
	};
</script>

<script lang="ts">
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure {...figure}>
	{#snippet fallback()}<Wire def={figure.def} />{/snippet}
</Figure>
