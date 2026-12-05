<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { ComponentProps } from 'svelte';
	import { NoToneMapping } from 'three';
	import StackScene from './StackScene.svelte';

	let props: ComponentProps<typeof StackScene> = $props();
</script>

<Canvas toneMapping={NoToneMapping} dpr={Math.min(devicePixelRatio, 2)}>
	<StackScene {...props} />
</Canvas>
