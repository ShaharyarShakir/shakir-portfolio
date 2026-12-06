<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { ComponentProps } from 'svelte';
	import { NoToneMapping } from 'three';
	import Glitch from '../figure/Glitch.svelte';
	import CityScene from './CityScene.svelte';

	let props: ComponentProps<typeof CityScene> = $props();
</script>

<Canvas toneMapping={NoToneMapping} dpr={Math.min(devicePixelRatio, 2)}>
	<CityScene {...props} />
	<Glitch active={props.comic && props.visible && !props.still} />
</Canvas>
