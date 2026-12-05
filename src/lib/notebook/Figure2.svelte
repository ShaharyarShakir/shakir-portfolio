<script lang="ts">
	import { rack } from '$lib/3d/fig2/geometry';
	import Figure from './Figure.svelte';
	import Wire from './Wire.svelte';
</script>

<Figure
	def={rack}
	number={2}
	name="full-stack"
	caption="A server rack and a database, with request packets flowing."
	label="a server rack connected to a database, with request and reply packets moving between them."
>
	{#snippet fallback()}<Wire def={rack} />{/snippet}
</Figure>
