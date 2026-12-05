<script lang="ts">
	import { chip } from '$lib/3d/fig1/geometry';
	import Chip from './Chip.svelte';
	import Figure from './Figure.svelte';

	let { cover = false }: { cover?: boolean } = $props();
</script>

<Figure
	def={chip}
	number={1}
	name={cover ? 'the chip' : 'systems'}
	caption="A CPU chip, with data pulsing along its traces."
	label="a CPU chip on a circuit board, with data flowing in and out along its traces."
	{cover}
>
	{#snippet fallback()}<Chip />{/snippet}
</Figure>
