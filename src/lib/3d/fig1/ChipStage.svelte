<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { ComponentProps } from 'svelte';
	import { NoToneMapping } from 'three';
	import ChipScene from './ChipScene.svelte';

	let props: ComponentProps<typeof ChipScene> = $props();
</script>

<Canvas toneMapping={NoToneMapping} dpr={Math.min(devicePixelRatio, 2)}>
	<ChipScene {...props} />
</Canvas>
