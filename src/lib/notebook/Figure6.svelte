<script lang="ts">
	import { cluster } from '$lib/3d/fig6/geometry';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={cluster}
	number={6}
	name="devops"
	caption="A cluster where pods spawn, fail and heal themselves."
	label="a control plane connected to three worker nodes, where a failing pod is removed and a new one takes its place."
>
	{#snippet fallback()}<Wire def={cluster} />{/snippet}
</Figure>
