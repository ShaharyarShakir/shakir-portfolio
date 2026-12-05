<script module lang="ts">
	import { rack } from '$lib/3d/fig2/geometry';

	/** Also read by the pinned journey, which draws every figure on one canvas. */
	export const figure = {
		def: rack,
		number: 2,
		name: 'full-stack',
		caption: 'A server rack and a database, with request packets flowing.',
		label: 'a server rack connected to a database, with request and reply packets moving between them.',
	};
</script>

<script lang="ts">
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure {...figure}>
	{#snippet fallback()}<Wire def={figure.def} />{/snippet}
</Figure>
