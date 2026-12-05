<script module lang="ts">
	import { finale, letters } from '$lib/3d/fig7/geometry';

	/** Also read by the pinned journey, which draws every figure on one canvas. */
	export const figure = {
		def: finale,
		number: 7,
		name: 'the whole system',
		caption: 'Every layer connected, as one diagram.',
		label: 'the whole system as one connected diagram, its blocks laid out as the letters SS.',
		stamp: 'SHIPPED',
		keys: letters.map((letter) => letter.names.join(' → ')),
	};
</script>

<script lang="ts">
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure {...figure}>
	{#snippet fallback()}<Wire def={figure.def} />{/snippet}
</Figure>
