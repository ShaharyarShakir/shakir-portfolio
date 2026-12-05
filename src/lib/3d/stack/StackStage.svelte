<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { ComponentProps } from 'svelte';
	import { NoToneMapping } from 'three';
	import Glitch from '../figure/Glitch.svelte';
	import StackScene from './StackScene.svelte';

	let props: ComponentProps<typeof StackScene> = $props();
</script>

<Canvas toneMapping={NoToneMapping} dpr={Math.min(devicePixelRatio, 2)}>
	<StackScene {...props} />
	<Glitch active={props.comic && props.visible && !props.still} />
</Canvas>
