<script lang="ts">
	import { kernel } from '$lib/3d/systems/geometry';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={kernel}
	number={1}
	name="systems"
	caption="A kernel passing requests from programs down to the hardware."
	label="three programs calling a kernel, which has a scheduler, paging and drivers, above the processor, memory and disk."
	keys={['programs: shell · editor · server', 'kernel: scheduler · paging · drivers', 'hardware: cpu · memory · disk']}
>
	{#snippet fallback()}<Wire def={kernel} />{/snippet}
</Figure>
