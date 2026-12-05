<script module lang="ts">
	import { kernel } from '$lib/3d/systems/geometry';

	/** Also read by the pinned journey, which draws every figure on one canvas. */
	export const figure = {
		def: kernel,
		number: 1,
		name: 'systems',
		caption: 'A kernel passing requests from programs down to the hardware.',
		label: 'three programs calling a kernel, which has a scheduler, paging and drivers, above the processor, memory and disk.',
		keys: ['programs: shell · editor · server', 'kernel: scheduler · paging · drivers', 'hardware: cpu · memory · disk'],
	};
</script>

<script lang="ts">
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure {...figure}>
	{#snippet fallback()}<Wire def={figure.def} />{/snippet}
</Figure>
