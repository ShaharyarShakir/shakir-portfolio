<script lang="ts">
	import { Canvas } from '@threlte/core';
	import type { ComponentProps } from 'svelte';
	import { NoToneMapping } from 'three';
	import Glitch from '../figure/Glitch.svelte';
	import ReleaseContext from '../figure/ReleaseContext.svelte';
	import CityScene from './CityScene.svelte';

	let props: ComponentProps<typeof CityScene> = $props();
</script>

<Canvas toneMapping={NoToneMapping} dpr={Math.min(devicePixelRatio, 2)}>
	<CityScene {...props} />
	<ReleaseContext />
	<Glitch active={props.comic && props.visible && !props.still} />
</Canvas>
