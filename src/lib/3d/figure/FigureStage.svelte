<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { ComponentProps } from 'svelte';
	import { NoToneMapping } from 'three';
	import Glitch from './Glitch.svelte';
	import ReleaseContext from './ReleaseContext.svelte';
	import FigureScene from './FigureScene.svelte';

	let props: ComponentProps<typeof FigureScene> = $props();
</script>

<Canvas toneMapping={NoToneMapping} dpr={Math.min(devicePixelRatio, 2)}>
	<!-- A new figure gets a new scene; the canvas stays. -->
	{#key props.figure}
		<FigureScene {...props} />
	{/key}
	<Glitch active={props.comic && props.visible && !props.still} />
	<ReleaseContext />
</Canvas>
