<script lang="ts">
	import { finale, letters } from '$lib/3d/fig7/geometry';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={finale}
	number={7}
	name="the whole system"
	caption="Every layer connected, as one diagram."
	label="the whole system as one connected diagram, its blocks laid out as the letters SS."
	stamp="SHIPPED"
	keys={letters.map((letter) => letter.names.join(' → '))}
>
	{#snippet fallback()}<Wire def={finale} />{/snippet}
</Figure>
