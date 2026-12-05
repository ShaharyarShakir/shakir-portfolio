<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { ComponentProps } from 'svelte';
	import { NoToneMapping } from 'three';
	import FigureScene from './FigureScene.svelte';

	let props: ComponentProps<typeof FigureScene> = $props();
</script>

<Canvas toneMapping={NoToneMapping} dpr={Math.min(devicePixelRatio, 2)}>
	<FigureScene {...props} />
</Canvas>
